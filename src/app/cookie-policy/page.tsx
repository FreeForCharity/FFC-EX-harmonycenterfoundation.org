import type { Metadata } from 'next'
import { siteConfig } from '@/lib/site.config'
import ContactDetails from '@/components/policy/ContactDetails'
import { pageMetadata } from '@/lib/pageMetadata'

export const metadata: Metadata = pageMetadata({
  title: 'Cookie Policy',
  description: `Cookie Policy for ${siteConfig.name}`,
  path: '/cookie-policy',
})

// Update this date when the policy changes
const LAST_UPDATED = 'December 25, 2026'

// This copy loads no analytics, advertising or embedded services. Describe a
// service here before adding it to the site.
export default function CookiePolicy() {
  return (
    <main id="main-content" className="pt-[140px] pb-[54px]">
      <div className="py-[27px] w-[90%] md:w-[80%] mx-auto">
        <div className="aria-font">
          <h1 className="text-[30px] text-[#333] pb-[10px] leading-[1em] font-[500]">
            <strong>Cookie Policy</strong>
          </h1>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            <em>Last Updated: {LAST_UPDATED}</em>
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            What cookies are
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            Cookies are small text files a website asks your browser to keep. Some are needed for a
            site to work; others are used to measure visits or to show content from other services.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Cookies this site sets
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            This site sets one cookie of its own, named cookie-consent. It remembers whether you
            chose Accept or Decline on the cookie notice, so the notice does not appear on every
            page. It lasts 12 months.
          </p>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            This site does not run analytics, advertising or tracking cookies.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Links to other services
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            Our donation page is on Givebutter and our scholarship application is a Google form.
            They open on those services&apos; own websites, which may set their own cookies under
            their own policies.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Changing your choice
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            Use the Cookie settings link at the bottom of any page to see the notice again and
            change your choice. You can also delete cookies at any time in your browser&apos;s
            settings.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Contact us
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            If you have questions about our use of cookies, please contact us:
          </p>
          <ContactDetails />
        </div>
      </div>
    </main>
  )
}
