import type { Metadata } from 'next'
import { siteConfig, siteUrl } from '@/lib/site.config'
import ContactDetails from '@/components/policy/ContactDetails'
import SupportingOrgDisclosure from '@/components/policy/SupportingOrgDisclosure'
import { pageMetadata } from '@/lib/pageMetadata'

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy',
  description: `Privacy Policy for ${siteConfig.name}`,
  path: '/privacy-policy',
})

// This copy loads no analytics, advertising or embedded services. Describe a
// service here before adding it to the site.
export default function PrivacyPolicy() {
  return (
    <main id="main-content" className="pt-[140px] pb-[54px]">
      <div className="py-[27px] w-[90%] md:w-[80%] mx-auto">
        <div className="aria-font">
          <h1 className="text-[30px] text-[#333] pb-[10px] leading-[1em] font-[500]">
            <strong>Privacy Policy</strong>
          </h1>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            <em>Effective Date: December 25, 2026</em>
          </p>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            At {siteConfig.name}, accessible from{' '}
            {/*
              siteUrl(), not siteConfig.url -- see ContactDetails: the origin
              alone drops the GitHub Pages base path and links off this site.
            */}
            <a href={siteUrl('/')} className="text-[#0062cc] underline">
              {siteUrl('/')}
            </a>
            , your privacy matters to us. This policy says what information this website collects,
            how we use it, and what you can ask us to do about it.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Who we are, and how this site is provided
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            {siteConfig.name} is the organization responsible for this website and for the personal
            data described in this policy.
          </p>
          <ContactDetails />
          <div className="pt-[14px]">
            <SupportingOrgDisclosure />
          </div>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Information we collect
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            This website has no accounts, no visitor comments, no online shop, and no analytics or
            advertising trackers. It sets one cookie, which remembers your answer to the cookie
            notice; the Cookie Policy describes it.
          </p>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            The contact form does not send anything through this website. It opens your own email
            app with your name, email address, phone number, subject and message filled in, and the
            message reaches us only when you press send there.
          </p>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            Donations are made on Givebutter and scholarship applications on a Google form. Those
            services collect what you enter on their own websites, under their own privacy policies,
            and share it with us so we can thank you, send a receipt, or consider your application.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            How we use your information
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            We use what you send us to answer you, to process your donation or application, and to
            keep the records the law requires.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Who we share it with
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            We do not sell, trade or rent personal information. We share it only with services that
            help us with the purposes above, or when the law requires it.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Your choices
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            You can ask us for a copy of the personal information we hold about you, and ask us to
            correct or erase it, unless the law requires us to keep it. Use the contact details
            above.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Children
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            This website is not directed at children under 13, and we do not knowingly collect
            information from them through it. A parent or guardian should fill in an application for
            a child.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Links to other sites
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            Other websites we link to have their own privacy practices, and we are not responsible
            for them.
          </p>
          <h2 className="text-[26px] leading-[30px] font-[700] text-[#333] mt-[20px] mb-[10px]">
            Changes to this policy
          </h2>
          <p className="text-[14px] text-[#666] pb-[10px] leading-[24px] font-[500]">
            We may update this policy. The current version is always on this page with its effective
            date.
          </p>
        </div>
      </div>
    </main>
  )
}
