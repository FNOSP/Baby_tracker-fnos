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
