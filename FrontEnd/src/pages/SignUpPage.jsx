import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import BorderAnimatedContainer from "../components/BorderAnimatedContainer";
import { MessageCircleIcon, LockIcon, MailIcon, UserIcon, LoaderIcon } from "lucide-react";
import { Link } from "react-router";

function SignUpPage() {
  const [formData, setFormData] = useState({ fullName: "", email: "", password: "" });
  const { signup, isSigningUp } = useAuthStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    signup({ ...formData, fullname: formData.fullName });
  };

  return (
    <div className="relative z-10 w-full flex items-center justify-center p-2">
      <div className="relative w-full max-w-[760px]">
        <BorderAnimatedContainer>
          <div className="w-full flex flex-col md:flex-row">
            {/* FORM CLOUMN - LEFT SIDE */}
            <div className="md:w-[55%] p-4 sm:px-7 sm:py-5 flex items-center justify-center md:border-r border-slate-600/30">
              <div className="w-full max-w-[320px]">
                {/* HEADING TEXT */}
                <div className="text-center mb-3">
                  <MessageCircleIcon className="w-9 h-9 mx-auto text-cyan-400 mb-2" />
                  <h2 className="text-xl font-bold text-slate-200 mb-1">Create Account</h2>
                  <p className="text-sm text-slate-400">Join the chat in a few steps</p>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-2.5">
                  {/* FULL NAME */}
                  <div>
                    <label className="auth-input-label !mb-1">Full Name</label>
                    <div className="relative">
                      <UserIcon className="auth-input-icon" />

                      <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="input !py-1.5"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>

                  {/* EMAIL INPUT */}
                  <div>
                    <label className="auth-input-label !mb-1">Email</label>
                    <div className="relative">
                      <MailIcon className="auth-input-icon" />

                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="input !py-1.5"
                        placeholder="johndoe@gmail.com"
                      />
                    </div>
                  </div>

                  {/* PASSWORD INPUT */}
                  <div>
                    <label className="auth-input-label !mb-1">Password</label>
                    <div className="relative">
                      <LockIcon className="auth-input-icon" />

                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="input !py-1.5"
                        placeholder="Enter your password"
                      />
                    </div>
                  </div>

                  {/* SUBMIT BUTTON */}
                  <button className="auth-btn" type="submit" disabled={isSigningUp}>
                    {isSigningUp ? (
                      <LoaderIcon className="w-full h-5 animate-spin text-center" />
                    ) : (
                      "Create Account"
                    )}
                  </button>
                </form>

                <div className="mt-3 text-center">
                  <Link to="/login" className="auth-link">
                    Already have an account? Login
                  </Link>
                </div>
              </div>
            </div>

            {/* FORM ILLUSTRATION - RIGHT SIDE */}
            <div className="hidden md:w-[45%] md:flex items-center justify-center p-4 bg-gradient-to-br from-cyan-500/10 to-slate-800/20">
              <div>
                <img
                  src="/signup.png"
                  alt="People using mobile devices"
                  className="w-full max-h-[210px] object-contain"
                />
                <div className="mt-3 text-center">
                  <h3 className="text-base font-medium text-cyan-400">Connect with your friends</h3>

                  <div className="mt-3 flex flex-wrap justify-center gap-1">
                    <span className="auth-badge">Free</span>
                    <span className="auth-badge">Easy Setup</span>
                    <span className="auth-badge">Private</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </BorderAnimatedContainer>
      </div>
    </div>
  );
}
export default SignUpPage;


