import { Logo, Wordmark } from "@/components/Logo";
import { PilotForm } from "./_home/PilotForm";

// The public home page, matching design/home-page.html.

const eyebrow = "text-[15px] font-semibold uppercase tracking-[0.08em]";
const h2 = "font-slab text-[40px] font-bold leading-[1.08] tracking-[-0.015em] sm:text-[52px]";
const wrap = "mx-auto max-w-[1240px] px-5 sm:px-8";
const pillDark =
  "inline-flex min-h-12 items-center rounded-full bg-barn px-7 text-lg font-semibold text-cream no-underline hover:text-brass-light";
const pillOutline =
  "inline-flex min-h-12 items-center rounded-full border-2 border-barn px-[26px] text-lg font-semibold text-barn no-underline";

const steps = [
  ["Scan the sign", "The camera on any phone opens the menu in the browser. Nothing to install, no account to make."],
  ["Order and go play", "Pick your food, leave a name and phone number, and see a wait time. Then go pick berries or ride the hayride."],
  ["Hear the bell, pay at pickup", "When the kitchen taps Ready, your phone rings. Walk up, pay the way the vendor already takes payment, and eat."],
];

const sampleOrders = [
  ["#24 · Maggie", "2 × Cider donuts, 1 × Hot cider"],
  ["#25 · Dale", "1 × Pulled pork plate"],
  ["#26 · Rosa", "3 × Kettle corn"],
];

const plans = [
  ["One day", "$75", "per event day", "Festivals and one-off events."],
  ["One season", "$400", "per season", "Strawberry season or the fall festival."],
  ["Full year", "$1,000", "per year", "Every season, every kitchen and every truck."],
];

export default function Home() {
  return (
    <div className="text-lg leading-[1.55]">
      <header className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6`}>
        <a href="#top" className="no-underline" aria-label="Supper Bell home">
          <Wordmark size={44} />
        </a>
        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-7 gap-y-2 text-base font-medium">
          <a href="#how" className="hidden py-2.5 no-underline md:inline">How it works</a>
          <a href="#organizers" className="hidden py-2.5 no-underline md:inline">For organizers</a>
          <a href="#vendors" className="hidden py-2.5 no-underline md:inline">For vendors</a>
          <a href="#pricing" className="hidden py-2.5 no-underline md:inline">Pricing</a>
          <a href="#pilot" className="inline-flex min-h-11 items-center rounded-full bg-barn px-[22px] font-semibold text-cream no-underline hover:text-brass-light">
            Book a free pilot
          </a>
        </nav>
      </header>

      <main id="top">
        <section className={`${wrap} flex flex-wrap items-center gap-16 pt-10 pb-24 sm:pt-14`}>
          <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-7">
            <p className={`${eyebrow} text-rust`}>For farm days, fall festivals &amp; food-truck rallies</p>
            <h1 className="font-slab text-5xl font-bold leading-[1.02] tracking-[-0.02em] sm:text-[76px]">
              Order from the line. Wait from the hayride.
            </h1>
            <p className="max-w-[560px] text-xl text-muted sm:text-[21px]">
              Guests scan a sign, pick their food, and get a ring on their phone when it&apos;s ready.
              They pay at the window, same as always. No app to download, no card on file, no new
              fees for your vendors.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="#pilot" className={pillDark}>Book a free pilot</a>
              <a href="#how" className={pillOutline}>See how it works</a>
            </div>
          </div>

          <div className="flex min-w-0 flex-[1_1_420px] justify-center" aria-hidden="true">
            <div className="w-[320px] max-w-full rounded-[48px] bg-[#10201A] p-3.5 shadow-[0_30px_60px_rgba(31,58,46,0.25)]">
              <div className="flex min-h-[560px] flex-col gap-[18px] rounded-[36px] bg-warm px-[22px] pt-7 pb-[26px]">
                <div className="flex items-center gap-2">
                  <Logo size={26} />
                  <span className="font-slab text-[17px] font-bold">Supper Bell</span>
                </div>
                <div className="flex flex-col gap-1.5 rounded-[22px] bg-barn p-[22px] text-cream">
                  <span className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brass-light">
                    Ding! Your order&apos;s up
                  </span>
                  <span className="font-slab text-[44px] font-bold leading-none">#24</span>
                  <span className="text-[15px]">Head to the window and pay when you pick up.</span>
                </div>
                <div className="flex flex-col gap-2.5 text-[15px]">
                  <span className="text-[13px] font-semibold uppercase tracking-[0.06em] text-muted-light">Cider House</span>
                  <div className="flex justify-between gap-3"><span>2 × Cider donuts</span><span>$8.00</span></div>
                  <div className="flex justify-between gap-3"><span>1 × Hot cider</span><span>$4.00</span></div>
                  <div className="h-px bg-line" />
                  <div className="flex justify-between gap-3 font-semibold"><span>Pay at pickup</span><span>$12.00</span></div>
                </div>
                <div className="mt-auto flex flex-col gap-2">
                  <div className="flex justify-between text-[13px] text-muted-light">
                    <span>Ordered</span><span>Cooking</span><span className="font-semibold text-barn">Ready</span>
                  </div>
                  <div className="h-2 rounded-full bg-brass" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="border-y border-line bg-warm">
          <div className={`${wrap} flex flex-col gap-14 py-24`}>
            <div className="flex max-w-[720px] flex-col gap-3.5">
              <p className={`${eyebrow} text-rust`}>How it works</p>
              <h2 className={h2}>Three steps, and nobody stands in line.</h2>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-8">
              {steps.map(([title, body], i) => (
                <div key={title} className="flex flex-col gap-3.5">
                  <span className="flex size-[52px] items-center justify-center rounded-full bg-barn font-slab text-[26px] font-bold text-brass-light">
                    {i + 1}
                  </span>
                  <h3 className="font-slab text-[28px] font-bold">{title}</h3>
                  <p className="text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={`${wrap} flex flex-wrap items-center gap-16 py-24`}>
          <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-[18px]">
            <p className={`${eyebrow} text-rust`}>In the kitchen</p>
            <h2 className={h2}>One simple list. One big button.</h2>
            <p className="text-xl text-muted">
              Orders land on a tablet or the owner&apos;s phone in the order they came in. Cook it, tap
              Ready, and the guest gets rung. That&apos;s the whole job. No POS to swap out and nothing
              to learn mid-rush.
            </p>
          </div>
          <div className="min-w-0 flex-[1_1_520px] rounded-[28px] bg-[#10201A] p-3.5" aria-hidden="true">
            <div className="flex flex-col gap-3.5 rounded-[18px] bg-warm p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-slab text-[22px] font-bold">Open orders</span>
                <span className="text-sm text-muted-light">3 waiting</span>
              </div>
              {sampleOrders.map(([who, items]) => (
                <div key={who} className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-line px-[18px] py-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-lg font-semibold">{who}</span>
                    <span className="text-[15px] text-muted-light">{items}</span>
                  </div>
                  <span className="flex min-h-12 items-center rounded-xl bg-barn px-[26px] text-[17px] font-semibold text-cream">
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-warm">
          <div className={`${wrap} grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-8 py-24`}>
            <div id="organizers" className="flex flex-col gap-5 rounded-[28px] bg-barn p-8 text-cream sm:p-11">
              <p className={`${eyebrow} text-brass-light`}>For organizers</p>
              <h2 className="font-slab text-[34px] font-bold leading-[1.1] sm:text-[40px]">One code covers every truck on the grounds.</h2>
              <ul className="flex list-disc flex-col gap-3 pl-[22px]">
                <li>Guests browse every menu in one place, wherever they&apos;re standing.</li>
                <li>Shorter lines mean guests stay longer and spend more.</li>
                <li>After the event, see how many orders each vendor took, to show them it was worth coming back.</li>
              </ul>
            </div>
            <div id="vendors" className="flex flex-col gap-5 rounded-[28px] border-2 border-barn bg-cream p-8 sm:p-11">
              <p className={`${eyebrow} text-rust`}>For vendors</p>
              <h2 className="font-slab text-[34px] font-bold leading-[1.1] sm:text-[40px]">Free to you when your event includes it.</h2>
              <ul className="flex list-disc flex-col gap-3 pl-[22px]">
                <li>Your menu is loaded before you arrive.</li>
                <li>Runs on a tablet from the organizer, or your own phone.</li>
                <li>Keep taking payment the way you already do. We never touch your money.</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="pricing" className={`${wrap} flex flex-col gap-12 py-24`}>
          <div className="flex max-w-[760px] flex-col gap-3.5">
            <p className={`${eyebrow} text-rust`}>Pricing</p>
            <h2 className={h2}>Priced like a tool, not a toll.</h2>
            <p className="text-xl text-muted">
              No per-order fees and no cut of anybody&apos;s sales. One flat price for the day, the season or the year.
            </p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-7">
            {plans.map(([name, price, unit, body], i) => (
              <div
                key={name}
                className={`flex flex-col gap-3.5 rounded-3xl bg-warm p-9 ${i === 2 ? "border-2 border-barn" : "border border-line"}`}
              >
                <h3 className="font-slab text-[28px] font-bold">{name}</h3>
                <div className="flex flex-col">
                  <span className="font-slab text-[44px] font-bold leading-tight">{price}</span>
                  <span className="text-base text-muted-light">{unit}</span>
                </div>
                <p className="text-muted">{body}</p>
              </div>
            ))}
          </div>
          <p className="max-w-[760px] text-muted">
            Every plan includes setup, menu loading, support, unlimited orders and every kitchen
            screen. Food trucks pay nothing.
          </p>
        </section>

        <section id="pilot" className="bg-barn text-cream">
          <div className={`${wrap} flex flex-wrap items-start gap-14 py-24`}>
            <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[18px]">
              <p className={`${eyebrow} text-brass-light`}>Spring 2027 pilot</p>
              <h2 className={h2}>Try Supper Bell free for a season.</h2>
              <p className="text-xl text-[#DCE3D8]">
                We&apos;re looking for a farm or festival to run it all spring. You get it free; we get
                honest feedback.
              </p>
            </div>
            <PilotForm />
          </div>
        </section>
      </main>

      <footer className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-10 text-[15px] text-muted`}>
        <Wordmark size={32} />
        <span>Made in Georgia · © 2026 Supper Bell</span>
      </footer>
    </div>
  );
}
