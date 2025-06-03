import React from 'react';

export const PEPA: React.FC = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0">
          <img
            className="w-full h-[600px] object-cover"
            src="https://images.pexels.com/photos/7551442/pexels-photo-7551442.jpeg"
            alt="Team celebrating success"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0099FF]/80 to-[#003366]/90 mix-blend-multiply" />
        </div>
        <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            PEPA – Pro-active Employee<br />Promotion and Advancement
          </h1>
          <p className="mt-6 text-xl text-white max-w-3xl">
            Help your employees grow — before they grow restless.
          </p>
          <div className="mt-10">
            <a
              href="https://calendly.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-[#0099FF] bg-white hover:bg-gray-50 transition-colors duration-200"
            >
              Request a Demo
            </a>
          </div>
        </div>
      </div>

      {/* Advance From Within */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900">
                Advance From Within
              </h2>
              <p className="mt-4 text-lg text-gray-500 leading-relaxed">
                Promoting from within is more than just a nice gesture — it's a competitive advantage. Every time you advance a high-performing employee internally, you're not just filling a role — you're preserving hard-won institutional knowledge, reducing onboarding costs, and reinforcing a culture of growth. PEPA empowers companies to proactively identify employees who are not only capable of more, but are already signaling they're ready to take the next step.
              </p>
            </div>
            <div className="mt-10 lg:mt-0">
              <img
                className="rounded-lg shadow-lg"
                src="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg"
                alt="Internal promotion celebration"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Intelligence Behind Internal Mobility */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
            <div className="order-2 lg:order-1">
              <img
                className="rounded-lg shadow-lg"
                src="https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg"
                alt="Data-driven insights"
              />
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl font-extrabold text-gray-900">
                The Intelligence Behind Internal Mobility
              </h2>
              <p className="mt-4 text-lg text-gray-500 leading-relaxed">
                PEPA uses advanced AI to analyze patterns in internal performance data, resume updates, professional certifications, peer feedback, and digital signals that indicate career ambition. Has an employee recently updated their resume? Taken a new certification course? Gained recognition from peers or managers? These are all signs they're ready — or actively preparing — for upward mobility.
              </p>
              <p className="mt-4 text-lg text-gray-500 leading-relaxed">
                Rather than letting those signals go unnoticed (or worse, letting them lead to a competitor), PEPA alerts you when your own team members are positioning themselves for growth. These insights allow you to engage in career conversations before talent starts job-hunting — because if someone is ready to grow, it might as well be with you.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Retain Talent Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900">
                Retain Talent. Reduce Turnover.
              </h2>
              <p className="mt-4 text-lg text-gray-500 leading-relaxed">
                When employees see a clear path forward within their organization, they stay longer and perform better. Lack of advancement opportunity is one of the top reasons employees leave — and often, managers aren't even aware their best people are eyeing the door.
              </p>
              <p className="mt-4 text-lg text-gray-500 leading-relaxed">
                PEPA changes that. By surfacing real-time promotion signals and suggesting advancement opportunities, PEPA helps you show your people that their journey doesn't have to be stagnant. A promotion, a stretch assignment, or a leadership opportunity may be exactly what keeps your top talent engaged — and off the open market.
              </p>
            </div>
            <div className="mt-10 lg:mt-0">
              <img
                className="rounded-lg shadow-lg"
                src="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg"
                alt="Team celebrating success"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Save Costs Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center">
            <div className="order-2 lg:order-1">
              <img
                className="rounded-lg shadow-lg"
                src="https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg"
                alt="Cost savings visualization"
              />
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl font-extrabold text-gray-900">
                Save Costs, Increase Efficiency
              </h2>
              <p className="mt-4 text-lg text-gray-500 leading-relaxed">
                Replacing an experienced employee can cost anywhere from 50% to 200% of their annual salary when factoring in recruitment, onboarding, and lost productivity. Promoting from within eliminates those costs and shortens the ramp-up time, since the employee already understands your systems, culture, and expectations.
              </p>
              <p className="mt-4 text-lg text-gray-500 leading-relaxed">
                With PEPA, internal promotions become a structured, data-driven process — not a last-minute scramble. You'll save time, reduce recruiting costs, and make faster, better hiring decisions from your existing talent pool.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-[#0099FF]">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:py-16 lg:px-8 lg:flex lg:items-center lg:justify-between">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            <span className="block">See It in Action</span>
            <span className="block text-white/90 text-2xl mt-2">
              Want to know who on your team is promotion-ready — and who might be preparing to move on?
            </span>
          </h2>
          <div className="mt-8 flex lg:mt-0 lg:flex-shrink-0">
            <div className="inline-flex rounded-md shadow">
              <a
                href="https://calendly.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-[#0099FF] bg-white hover:bg-gray-50"
              >
                Request a Demo of PEPA
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};