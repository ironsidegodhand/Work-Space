import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return <main className="grid min-h-[calc(100vh-72px)] place-items-center p-6"><SignUp routing="path" path="/sign-up" signInUrl="/sign-in" /></main>;
}
