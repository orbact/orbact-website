import { CalendarCheck, MessageSquareText, PhoneMissed } from "lucide-react";
import { Play } from "@/components/sections/home/play";
import { pagesUi } from "./strings";
import "./agent-demo.css";

const t = pagesUi.services.agentDemo;

/**
 * One agent at work, drawn in code: a missed call comes in, the agent texts back, and a booking lands on the
 * calendar. Plays once the first time it is on screen; reduced motion and no-JS show the finished state.
 * Illustrative and labelled so. Self-contained, so the services page can drop it with one line.
 */
export function AgentDemo() {
  return (
    <section aria-labelledby="agent-demo-title" className="container-site mt-16 md:mt-24">
      <div className="rounded-panel bg-paper-sunk px-5 py-8 md:p-10 lg:p-12">
        <div className="flex flex-col gap-3 md:max-w-[60ch]">
          <p className="flex items-center gap-3 text-small font-[560] text-graphite">
            {t.tag}
            <span className="ad-illus">{t.illustrative}</span>
          </p>
          <h2 id="agent-demo-title" className="face-h3 text-h3">
            {t.title}
          </h2>
          <p className="text-graphite">{t.body}</p>
        </div>

        <Play once role="img" aria-label={t.label} className="agent-demo mt-8 md:mt-10">
          <div aria-hidden className="ad-step ad-s1">
            <span className="ad-icon ad-ring">
              <PhoneMissed className="size-5" strokeWidth={1.75} />
            </span>
            <span className="ad-kicker">{t.call.kicker}</span>
            <span className="face-h3 text-lead">{t.call.title}</span>
            <span className="text-small text-graphite">{t.call.meta}</span>
          </div>

          <span aria-hidden className="ad-link ad-l1"><span /></span>

          <div aria-hidden className="ad-step ad-s2">
            <span className="ad-icon">
              <MessageSquareText className="size-5" strokeWidth={1.75} />
            </span>
            <span className="ad-kicker">{t.text.kicker}</span>
            <span className="ad-bubble ad-out">{t.text.sent}</span>
            <span className="ad-bubble ad-in">{t.text.reply}</span>
          </div>

          <span aria-hidden className="ad-link ad-l2"><span /></span>

          <div aria-hidden className="ad-step ad-s3">
            <span className="ad-icon">
              <CalendarCheck className="size-5" strokeWidth={1.75} />
            </span>
            <span className="ad-kicker">{t.book.kicker}</span>
            <span className="ad-cal">
              {t.book.slots.map((slot) => (
                <span key={slot} className="ad-slot">
                  <span className="ad-time">{slot}</span>
                  <span className="ad-lane" />
                </span>
              ))}
              <span className="ad-booking">{t.book.booking}</span>
            </span>
          </div>
        </Play>
      </div>
    </section>
  );
}
