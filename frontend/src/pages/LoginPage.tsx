import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { pageTransition, pageVariants } from "../app/motion";
import { useAuth } from "../app/auth";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";

const DEMO_EMAIL = "demo@aquasentinel.com";
const DEMO_PASS = "demo123";

export default function LoginPage() {
  const auth = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASS);
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const ok = useMemo(() => email.length > 3 && password.length > 0, [email, password]);

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <div className="relative min-h-screen text-white overflow-hidden">
        {/* Ambient Layers */}
        <div className="ambient-layer-1" />
        <div className="ambient-layer-2" />

        <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-5 py-12">
          <Card className="w-full max-w-md overflow-hidden bg-[#0d1526]">
            <div className="relative px-6 py-7">
              <div className="absolute inset-0 bg-[radial-gradient(900px_320px_at_20%_10%,rgba(0,212,170,0.14),transparent_60%)]" />
              <div className="relative">
                <div className="text-center">
                  <div className="text-xl font-extrabold tracking-tight">
                    Aqua<span className="text-accent">Sentinel</span>
                  </div>
                  <div className="mt-1 text-sm text-muted">Welcome back</div>
                </div>

                <div className="mt-6 space-y-3">
                  <div>
                    <div className="mb-2 text-xs font-semibold tracking-widest text-muted">EMAIL</div>
                    <Input
                      left={<Mail className="h-4 w-4" />}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      autoComplete="email"
                    />
                  </div>
                  <div>
                    <div className="mb-2 text-xs font-semibold tracking-widest text-muted">PASSWORD</div>
                    <Input
                      left={<Lock className="h-4 w-4" />}
                      right={
                        <button
                          type="button"
                          onClick={() => setShow((s) => !s)}
                          className="rounded-lg p-1 hover:bg-white/5"
                          aria-label={show ? "Hide password" : "Show password"}
                        >
                          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      type={show ? "text" : "password"}
                      autoComplete="current-password"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex items-center gap-2 text-sm text-white/75">
                      <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-white/10" />
                      Remember me
                    </label>
                    <Link to="/" className="text-sm font-semibold text-white/70 hover:text-white">
                      Back to Home
                    </Link>
                  </div>

                  {err ? (
                    <div className="rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
                      {err}
                    </div>
                  ) : null}

                  <Button
                    className="w-full py-3 mt-2 rounded-lg font-bold text-white text-base cursor-pointer bg-gradient-to-r from-[#00d4aa] to-[#00a896] hover:opacity-90 transition-all duration-200"
                    disabled={!ok}
                    onClick={() => {
                      setErr(null);
                      const success = auth.login(email.trim(), password);
                      if (!success) {
                        setErr("Invalid credentials. Use the demo account below.");
                        return;
                      }
                      nav("/dashboard");
                    }}
                  >
                    Login
                  </Button>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <div className="text-xs font-semibold tracking-widest text-muted">DEMO CREDENTIALS</div>
                    <div className="mt-2 text-sm text-white/80">
                      Email: <span className="font-semibold text-white">{DEMO_EMAIL}</span>
                    </div>
                    <div className="mt-1 text-sm text-white/80">
                      Password: <span className="font-semibold text-white">{DEMO_PASS}</span>
                    </div>
                  </div>

                  <div className="pt-1 text-center text-xs text-white/45">
                    This is a demo login (state is kept in memory only).
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}

