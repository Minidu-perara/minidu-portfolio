import { PortraitLines } from "@/components/drawings/portrait-lines";
import { profile } from "@/content/profile";

/**
 * Runs before the first paint, so the opening is either there from the start
 * or never seen. It plays each time the top of the home page is loaded, not
 * when moving around the site or going back, and any tap, key or scroll ends
 * it. Without JavaScript the page simply appears.
 */
const start = `try{
var root=document.documentElement,end=function(){root.removeAttribute("data-opening")},visit=performance.getEntriesByType("navigation")[0];
if(location.pathname==="/"&&(!location.hash||location.hash==="#top")&&!(visit&&visit.type==="back_forward")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
root.setAttribute("data-opening","draw");
addEventListener("animationstart",function(e){if(e.animationName==="opening-clear"&&root.hasAttribute("data-opening"))root.setAttribute("data-opening","clear")});
addEventListener("animationend",function(e){if(e.animationName==="opening-clear")end()});
["pointerdown","keydown","wheel","touchmove"].forEach(function(t){addEventListener(t,end,{once:true,passive:true})});
setTimeout(end,5000)
}}catch(e){}`;

export function OpeningScript() {
  return <script dangerouslySetInnerHTML={{ __html: start }} />;
}

/** The hero as a drawing, over the real one: rings, name and portrait in lines, which then clear from the centre of the rings outwards. */
export function Opening() {
  const [first, last] = profile.name.split(" ");
  return (
    <div aria-hidden className="opening print:hidden">
      <svg viewBox="0 0 200 200" preserveAspectRatio="none" fill="none" className="opening-rings">
        {[1, 2, 3, 4].map((ring) => (
          <circle key={ring} cx="100" cy="100" className={`opening-ring opening-ring-${ring}`} />
        ))}
      </svg>
      <p className="hero-name display">
        <span>{first}</span> <span>{last}</span>
      </p>
      <PortraitLines className="hero-portrait" />
    </div>
  );
}
