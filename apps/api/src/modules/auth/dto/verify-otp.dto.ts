export class VerifyOtpDto {
  email!: string;
  code!: string;
  tempToken?: string;
}
