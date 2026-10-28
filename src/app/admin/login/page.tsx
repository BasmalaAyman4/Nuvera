import Link from 'next/link';
import Image from 'next/image';
import { Flower2, ShieldCheck } from 'lucide-react';
import { LoginForm } from '@/features/auth/components/login-form';
import logoImg from '@/assets/logo.png';
import iconLogoImg from '@/assets/iconlogo.png';

export default function Page() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2 bg-background text-foreground">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-primary p-16 text-cream lg:flex">
        <Link href="/en" className="block max-w-[200px] brightness-0 invert">
          <Image
            src={logoImg}
            alt="golura"
            width={180}
            height={50}
            className="h-12 w-auto object-contain"
            priority
          />
        </Link>
        <div className="relative z-10">
          <p className="mb-5 text-xs tracking-[.25em] text-peach font-semibold uppercase">
            Behind Every Daily Glow
          </p>
          <h1 className="serif max-w-lg text-6xl leading-tight font-serif text-cream">
            A little care.
            <br />
            Beautifully managed.
          </h1>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-cream/80">
            Your space to curate the collection and look after every detail.
          </p>
        </div>
        <Flower2
          className="absolute -right-16 bottom-8 h-80 w-80 text-white/10"
          strokeWidth={0.6}
        />
        <p className="text-xs text-cream/70 tracking-widest uppercase">
          Golura Studio · Your Daily Glow
        </p>
      </section>

      <section className="flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm">
          <Link href="/en" className="mb-10 block lg:hidden">
            <Image
              src={logoImg}
              alt="golura"
              width={160}
              height={46}
              className="h-10 w-auto object-contain"
            />
          </Link>
          <div className="mb-6 flex items-center gap-3">
            <Image
              src={iconLogoImg}
              alt="Golura"
              width={42}
              height={42}
              className="h-10 w-10 rounded-full object-contain shadow-2xs"
            />
            <span className="inline-flex rounded-full bg-primary/10 p-2 text-primary">
              <ShieldCheck size={20} />
            </span>
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome back.
          </h2>
          <p className="mb-8 mt-2 text-sm leading-relaxed text-muted-foreground">
            Sign in with your staff credentials to manage Golura.
          </p>
          <LoginForm />
          <Link
            href="/en"
            className="mt-8 block text-center text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            ← Back to the storefront
          </Link>
        </div>
      </section>
    </main>
  );
}
