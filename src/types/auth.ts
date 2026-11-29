export interface AuthUser {
  id: string;
  email: string;
  user_metadata?: {
    username?: string;
    display_name?: string;
  };
}

export interface SignUpFormData {
  display_name: string;
  username: string;
  email: string;
  password: string;
}

export interface SignInFormData {
  email: string;
  password: string;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface ResetPasswordFormData {
  password: string;
  password_confirm: string;
}
