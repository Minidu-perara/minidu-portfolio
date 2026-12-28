import { Section } from "@/components/ui/section";
import { profile } from "@/content/profile";
import { getLatestPosts } from "@/lib/substack";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** The latest Substack posts. Built but not shown; app/page.tsx says how to switch it on. */
export async function WritingSection() {
  const posts = await getLatestPosts(new URL("/feed", profile.substackHref).href);

  return (
    <Section id="writing" title="Writing">
      {posts.length > 0 ? (
        <ul className="grid gap-7">
          {posts.map((post) => (
            <li key={post.url}>
              <h3 className="text-lg leading-snug font-semibold">
                <a href={post.url} className="link">
                  {post.title}
                </a>
              </h3>
              <p className="mt-1 text-dim">
                <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
              </p>
              {post.excerpt && <p className="mt-1.5 line-clamp-2 max-w-[42rem]">{post.excerpt}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p>I publish my writing on Substack. Subscribe there to get new posts by email.</p>
      )}
      <a href={profile.substackHref} className="link mt-5 inline-flex min-h-11 items-center">
        Read on Substack
      </a>
    </Section>
  );
}
