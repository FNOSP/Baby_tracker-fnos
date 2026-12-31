package app

import (
	"strings"
	"testing"
)

func TestIsPasswordLengthValid(t *testing.T) {
	tests := []struct {
		name     string
		password string
		want     bool
	}{
		{name: "below minimum", password: "12345", want: false},
		{name: "minimum", password: "123456", want: true},
		{name: "typical", password: "secure-password", want: true},
		{name: "maximum", password: strings.Repeat("x", maxPasswordLength), want: true},
		{name: "above maximum", password: strings.Repeat("x", maxPasswordLength+1), want: false},
		{name: "minimum multibyte runes", password: "密码六个字符", want: true},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			t.Parallel()
			if got := isPasswordLengthValid(test.password); got != test.want {
				t.Fatalf("isPasswordLengthValid(%q) = %v, want %v", test.password, got, test.want)
			}
		})
	}
}

func TestAutoSignInGatewaySynchronizesAdminRole(t *testing.T) {
	application := newTestApp(t)
	identity := &gatewayIdentity{
		UserID:   "1000",
		Username: "fnos-admin",
		Admin:    true,
	}

	user, err := application.autoSignInGateway(t.Context(), identity)
	if err != nil {
		t.Fatal(err)
	}
	if got := stringValue(user["role"]); got != "admin" {
		t.Fatalf("gateway admin role = %q, want admin", got)
	}
	if got := stringValue(user["status"]); got != "approved" {
		t.Fatalf("gateway admin status = %q, want approved", got)
	}

	identity.Admin = false
	downgraded, err := application.autoSignInGateway(t.Context(), identity)
	if err != nil {
		t.Fatal(err)
	}
	if userID(downgraded) != userID(user) {
		t.Fatalf("gateway user id changed from %d to %d", userID(user), userID(downgraded))
	}
	if got := stringValue(downgraded["role"]); got != "user" {
		t.Fatalf("downgraded gateway role = %q, want user", got)
	}

	var storedRole string
	if err := application.db.QueryRowContext(t.Context(),
		"SELECT role FROM users WHERE username = ?", identity.Username).Scan(&storedRole); err != nil {
		t.Fatal(err)
	}
	if storedRole != "user" {
		t.Fatalf("stored gateway role = %q, want user", storedRole)
	}
}

func TestAutoSignInGatewayPreservesLockedAdminRole(t *testing.T) {
	application := newTestApp(t)
	identity := &gatewayIdentity{
		UserID:   "1000",
		Username: "fnos-admin",
		Admin:    true,
	}
	user, err := application.autoSignInGateway(t.Context(), identity)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := application.db.ExecContext(t.Context(),
		"UPDATE users SET gateway_role_locked = 1 WHERE id = ?", userID(user)); err != nil {
		t.Fatal(err)
	}

	identity.Admin = false
	locked, err := application.autoSignInGateway(t.Context(), identity)
	if err != nil {
		t.Fatal(err)
	}
	if got := stringValue(locked["role"]); got != "admin" {
		t.Fatalf("locked gateway role = %q, want admin", got)
	}
	if got := stringValue(locked["status"]); got != "approved" {
		t.Fatalf("locked gateway status = %q, want approved", got)
	}

	if _, err := application.db.ExecContext(t.Context(),
		"UPDATE users SET gateway_role_locked = 0 WHERE id = ?", userID(user)); err != nil {
		t.Fatal(err)
	}
	unlocked, err := application.autoSignInGateway(t.Context(), identity)
	if err != nil {
		t.Fatal(err)
	}
	if got := stringValue(unlocked["role"]); got != "user" {
		t.Fatalf("unlocked gateway role = %q, want user", got)
	}
}

func TestAutoSignInGatewayCreatesPrimaryAdminAndKeepsOtherAdmins(t *testing.T) {
	application := newTestApp(t)
	if _, err := application.db.ExecContext(t.Context(), "DELETE FROM users"); err != nil {
		t.Fatal(err)
	}

	first, err := application.autoSignInGateway(t.Context(), &gatewayIdentity{
		UserID:   "1000",
		Username: "first-admin",
		Admin:    true,
	})
	if err != nil {
		t.Fatal(err)
	}
	if intValue(first["is_primary_admin"]) != 1 {
		t.Fatalf("first gateway admin is_primary_admin = %d, want 1",
			intValue(first["is_primary_admin"]))
	}

	second, err := application.autoSignInGateway(t.Context(), &gatewayIdentity{
		UserID:   "1001",
		Username: "second-admin",
		Admin:    true,
	})
	if err != nil {
		t.Fatal(err)
	}
	if got := stringValue(second["role"]); got != "admin" {
		t.Fatalf("second gateway admin role = %q, want admin", got)
	}

	firstAgain, err := application.autoSignInGateway(t.Context(), &gatewayIdentity{
		UserID:   "1000",
		Username: "first-admin",
		Admin:    true,
	})
	if err != nil {
		t.Fatal(err)
	}
	if got := stringValue(firstAgain["role"]); got != "admin" {
		t.Fatalf("returning gateway admin role = %q, want admin", got)
	}
	var secondRole string
	if err := application.db.QueryRowContext(t.Context(),
		"SELECT role FROM users WHERE username = 'second-admin'").Scan(&secondRole); err != nil {
		t.Fatal(err)
	}
	if secondRole != "admin" {
		t.Fatalf("second gateway admin role after first returns = %q, want admin", secondRole)
	}

	demoted, err := application.autoSignInGateway(t.Context(), &gatewayIdentity{
		UserID:   "1000",
		Username: "first-admin",
		Admin:    false,
	})
	if err != nil {
		t.Fatal(err)
	}
	if got := stringValue(demoted["role"]); got != "user" {
		t.Fatalf("demoted primary gateway admin role = %q, want user", got)
	}
	var secondPrimary int
	if err := application.db.QueryRowContext(t.Context(), `
		SELECT is_primary_admin FROM users WHERE username = 'second-admin'`,
	).Scan(&secondPrimary); err != nil {
		t.Fatal(err)
	}
	if secondPrimary != 1 {
		t.Fatalf("second administrator is_primary_admin = %d, want 1", secondPrimary)
	}
}
