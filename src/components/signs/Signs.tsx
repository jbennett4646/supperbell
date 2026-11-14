import { Logo } from "@/components/Logo";

// The four approved QR signs from design/, drawn at their design sizes in
// pixels. FitScale scales them to the screen or to real paper.

export type SignProps = {
  qr: string; // SVG markup from qrSvg()
  name: string; // Who the code orders from: a vendor, or the whole event
  eventName: string;
  wholeEvent: boolean;
};

export const SIGNS = {
  counter: { label: "Counter sign", size: "18 × 24 in", width: 864, height: 1152, printScale: (18 * 96) / 864 },
  tent: { label: "Table tent", size: "5 × 7 in", width: 480, height: 672, printScale: (5 * 96) / 480 },
  truck: { label: "Truck decal", size: "8 × 8 in", width: 576, height: 576, printScale: (8 * 96) / 576 },
  banner: { label: "Event banner", size: "3 × 6 ft", width: 1440, height: 720, printScale: (72 * 96) / 1440 },
} as const;

export type SignKind = keyof typeof SIGNS;

const slab = "font-slab font-bold";

function Qr({ svg, size }: { svg: string; size: number }) {
  return (
    <div
      role="img"
      aria-label="QR code"
      style={{ width: size, height: size }}
      className="[&>svg]:block [&>svg]:size-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export function CounterSign({ qr, name }: SignProps) {
  return (
    <div className="flex size-full flex-col items-center gap-9 bg-barn px-[72px] py-16 text-center text-cream">
      <div className="flex items-center gap-4">
        <Logo size={72} inverted />
        <span className={`${slab} text-[48px] tracking-[-0.01em]`}>Supper Bell</span>
      </div>
      <div className="flex flex-col gap-2.5">
        <h1 className={`${slab} text-[112px] leading-[0.98] tracking-[-0.02em] text-brass-light`}>
          Skip the line.
        </h1>
        <p className="text-[34px] font-medium">Scan to order from {name}</p>
      </div>
      <div className="rounded-[32px] bg-cream p-8">
        <Qr svg={qr} size={400} />
      </div>
      <div className="mt-auto grid w-full grid-cols-3 gap-6">
        {["Scan", "Order & go play", "Hear the bell, pay at pickup"].map((step, i) => (
          <div key={step} className="flex flex-col items-center gap-2">
            <span className={`${slab} text-[40px] text-brass-light`}>{i + 1}</span>
            <span className="text-[24px] font-semibold">{step}</span>
          </div>
        ))}
      </div>
      <p className="text-[22px] text-[#DCE3D8]">No app to download · Pay at the window</p>
    </div>
  );
}

export function TentSign({ qr }: SignProps) {
  return (
    <div className="flex size-full flex-col items-center gap-[22px] border-[10px] border-barn bg-cream px-10 pb-9 pt-10 text-center text-barn">
      <div className="flex items-center gap-2.5">
        <Logo size={44} />
        <span className={`${slab} text-[30px]`}>Supper Bell</span>
      </div>
      <h1 className={`${slab} text-[58px] leading-none tracking-[-0.02em]`}>Skip the line.</h1>
      <div className="rounded-[20px] border-2 border-barn bg-warm p-[18px]">
        <Qr svg={qr} size={230} />
      </div>
      <p className="text-[22px] font-semibold leading-[1.3]">
        Scan to order.
        <br />
        We&apos;ll ring you when it&apos;s ready.
      </p>
      <p className="mt-auto text-[16px] font-semibold uppercase tracking-[0.06em] text-rust">
        Pay at pickup · No app needed
      </p>
    </div>
  );
}

export function TruckSign({ qr, name }: SignProps) {
  return (
    <div className="flex size-full items-center gap-8 rounded-[44px] bg-barn p-10 text-cream">
      <div className="flex min-w-0 flex-1 flex-col gap-[18px] self-stretch">
        <div className="flex items-center gap-2.5">
          <Logo size={40} inverted />
          <span className={`${slab} text-[26px]`}>Supper Bell</span>
        </div>
        <h1 className={`${slab} text-[50px] leading-none tracking-[-0.02em] text-brass-light`}>
          Order here from your phone
        </h1>
        <p className="text-[19px] leading-[1.4]">We&apos;ll ring you when it&apos;s up. Pay at the window.</p>
        <p className="mt-auto text-[15px] font-semibold uppercase tracking-[0.08em] text-[#DCE3D8]">{name}</p>
      </div>
      <div className="flex-none rounded-[24px] bg-cream p-[18px]">
        <Qr svg={qr} size={210} />
      </div>
    </div>
  );
}

export function BannerSign({ qr, name, eventName, wholeEvent }: SignProps) {
  return (
    <div className="flex size-full items-center gap-[88px] border-[16px] border-barn bg-cream px-[88px] py-[72px] text-barn">
      <div className="flex min-w-0 flex-1 flex-col gap-7">
        <div className="flex items-center gap-4">
          <Logo size={68} />
          <span className={`${slab} text-[44px] tracking-[-0.01em]`}>Supper Bell</span>
          <span className="text-[24px] text-muted-light">at {eventName}</span>
        </div>
        <h1 className={`${slab} text-[124px] leading-[0.95] tracking-[-0.025em]`}>
          {wholeEvent ? (
            <>
              One code.
              <br />
              Every truck.
            </>
          ) : (
            "Skip the line."
          )}
        </h1>
        <p className="max-w-[760px] text-[32px] font-medium leading-[1.3]">
          {wholeEvent
            ? "Browse every menu on the grounds, order from wherever you're standing, and we'll ring you when it's ready."
            : `Order from ${name} on your phone, go enjoy the day, and we'll ring you when it's ready.`}
        </p>
        <p className="text-[22px] font-semibold uppercase tracking-[0.08em] text-rust">
          Pay at pickup · No app needed
        </p>
      </div>
      <div className="flex flex-none flex-col items-center gap-5 rounded-[36px] bg-barn p-8">
        <div className="rounded-[20px] bg-cream p-6">
          <Qr svg={qr} size={360} />
        </div>
        <span className={`${slab} text-[34px] text-brass-light`}>Scan to order</span>
      </div>
    </div>
  );
}

export const SIGN_COMPONENTS: Record<SignKind, (props: SignProps) => React.ReactNode> = {
  counter: CounterSign,
  tent: TentSign,
  truck: TruckSign,
  banner: BannerSign,
};
