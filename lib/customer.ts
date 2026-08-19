export type PublicCustomer = {
  id: string;
  phone: string;
  phoneCode: string;
  email: string | null;
  fullName: string | null;
  phoneVerified: boolean;
  emailVerified: boolean;
};

export function toPublicCustomer(user: PublicCustomer): PublicCustomer {
  return {
    id: user.id,
    phone: user.phone,
    phoneCode: user.phoneCode,
    email: user.email,
    fullName: user.fullName,
    phoneVerified: user.phoneVerified,
    emailVerified: user.emailVerified,
  };
}
