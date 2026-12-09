import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return <main className="grid min-h-[calc(100vh-72px)] place-items-center p-6"><SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" /></main>;
}
