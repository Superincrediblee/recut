/* import React from 'react';
import { Link } from 'react-router-dom';

export const Home: React.FC = () => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-white to-blue-50">
      <div className="mx-auto max-w-7xl">
        <div className="relative z-10 pb-8 bg-transparent sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
          <main className="px-4 mx-auto mt-10 max-w-7xl sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
            <div className="sm:text-center lg:text-left">
              <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
                <span className="block">AI-Powered</span>
                <span className="block text-[#0099FF]">Employee Retention</span>
              </h1>
              <p className="mt-3 text-base text-gray-600 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                Leverage artificial intelligence to predict and reduce employee turnover. Our advanced analytics help you identify and retain key talent before it's too late.
              </p>
              <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                <div className="rounded-md shadow">
                  <a
                    href="https://calendly.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-gradient-to-r from-[#0099FF] to-[#003366] hover:opacity-90 md:py-4 md:text-lg md:px-10 transition-all duration-200"
                  >
                    Request a Demo
                  </a>
                </div>
                <div className="mt-3 sm:mt-0 sm:ml-3">
                  <Link
                    to="/product"
                    className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-[#003366] bg-blue-50 hover:bg-blue-100 md:py-4 md:text-lg md:px-10 transition-all duration-200"
                  >
                    Learn More
                  </Link>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
      <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
        <div className="relative w-full h-56 sm:h-72 md:h-96 lg:w-full lg:h-full">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0099FF]/10 to-[#003366]/20 mix-blend-multiply z-10"></div>
          <img
            className="object-cover w-full h-full"
            src="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
            alt="Team collaboration"
          />
        </div>
      </div>
    </div>
  );
}; */
import React, { useState } from 'react';
import {
  ChevronRight,
  Shield,
  Brain,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Zap,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
export const Home: React.FC = () => {
  const features = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: 'AI-Powered Detection',
      description:
        'Advanced algorithms analyze behavioral patterns and early warning signals across multiple data sources',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Risk Assessment',
      description:
        'Proprietary risk model generates accurate flight risk scores and personalized retention strategies',
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: 'Real-time Dashboards',
      description:
        'Interactive dashboards provide actionable insights and trend analysis for HR teams',
    },
    {
      icon: <AlertTriangle className="w-8 h-8" />,
      title: 'Smart Alerts',
      description:
        'Instant notifications when employees show early signs of disengagement or flight risk',
    },
  ];

  const stats = [
    { number: '85%', label: 'Reduction in Turnover' },
    { number: '92%', label: 'Prediction Accuracy' },
    { number: '60%', label: 'Cost Savings' },
    { number: '24/7', label: 'Monitoring' },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-blue-100">
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes bounce-slow {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        @keyframes pulse-slow {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.8s ease-out;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
      `}</style>

      {/* Hero Section */}
      <section className="relative px-4 pt-24 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-8 animate-fade-in">
              <div className="inline-flex items-center px-4 py-2 space-x-2 text-sm font-medium text-blue-800 bg-blue-100 rounded-full">
                <Zap className="w-4 h-4" />
                <span>AI-Powered Employee Retention</span>
              </div>

              <h1 className="text-5xl font-bold leading-tight text-gray-900 lg:text-6xl">
                Predict & Prevent
                <span className="block text-transparent bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text">
                  Employee Turnover
                </span>
              </h1>

              <p className="max-w-2xl text-xl leading-relaxed text-gray-600">
                Re-Recruit uses advanced AI to detect early signs of employee
                disengagement and flight risk, helping you retain your top
                talent before they start looking elsewhere.
              </p>

              <div className="flex flex-col gap-4 sm:flex-row">
                <Link to="/product">
                  <button className="flex items-center justify-center px-8 py-4 space-x-2 font-semibold text-white transition-all duration-300 transform shadow-xl group bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl hover:from-blue-700 hover:to-blue-800 hover:scale-105 hover:shadow-2xl">
                    <span>Learn More</span>
                    <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </Link>

                <a href="https://calendly.com">
                  <button className="px-8 py-4 font-semibold text-blue-600 transition-all duration-300 transform border-2 border-blue-600 rounded-xl hover:bg-blue-50 hover:scale-105">
                    Request a Demo
                  </button>
                </a>
              </div>

              <div className="flex items-center pt-8 space-x-8">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="text-center animate-slide-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="text-2xl font-bold text-blue-600">
                      {stat.number}
                    </div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative animate-float">
              <div className="absolute inset-0 transform bg-gradient-to-r from-blue-400 to-blue-600 rounded-3xl rotate-6 opacity-20"></div>
              <img
                src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Team collaboration"
                className="relative object-cover w-full transition-transform duration-500 transform shadow-2xl rounded-3xl h-96 hover:scale-105"
              />

              {/* Floating Cards */}
              <div className="absolute p-4 bg-white shadow-xl -top-4 -left-4 rounded-xl animate-bounce-slow">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                  <span className="text-sm font-semibold">Retention +85%</span>
                </div>
              </div>

              <div className="absolute p-4 bg-white shadow-xl -bottom-4 -right-4 rounded-xl animate-pulse-slow">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-6 h-6 text-orange-500" />
                  <span className="text-sm font-semibold">Risk Detected</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Background Elements */}
        <div className="absolute w-20 h-20 bg-blue-200 rounded-full opacity-50 top-20 left-10 animate-pulse"></div>
        <div className="absolute w-32 h-32 bg-blue-300 rounded-full bottom-20 right-10 opacity-30 animate-bounce-slow"></div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="relative py-20 overflow-hidden bg-white"
      >
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="mb-6 text-4xl font-bold text-gray-900 lg:text-5xl">
              Powerful Features for
              <span className="block text-transparent bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text">
                Smarter HR Decisions
              </span>
            </h2>
            <p className="max-w-3xl mx-auto text-xl text-gray-600">
              Our AI-powered platform combines multiple data sources to provide
              unprecedented insights into employee engagement and retention.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-8 transition-all duration-500 transform border border-blue-100 group bg-gradient-to-br from-blue-50 to-white rounded-2xl hover:border-blue-300 hover:scale-105 hover:shadow-xl animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-center w-16 h-16 mb-6 transition-transform duration-300 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl group-hover:scale-110">
                  {React.cloneElement(feature.icon, {
                    className: 'w-8 h-8 text-white',
                  })}
                </div>
                <h3 className="mb-4 text-xl font-bold text-gray-900">
                  {feature.title}
                </h3>
                <p className="leading-relaxed text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Background Pattern */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5">
          <div className="absolute w-4 h-4 bg-blue-600 rounded-full top-20 left-20 animate-ping"></div>
          <div className="absolute w-6 h-6 bg-blue-500 rounded-full bottom-20 right-20 animate-pulse"></div>
          <div className="absolute w-3 h-3 bg-blue-700 rounded-full top-1/2 left-1/4 animate-bounce"></div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative py-20 overflow-hidden text-white bg-gradient-to-r from-blue-600 to-blue-800">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-8">
              <h2 className="text-4xl font-bold leading-tight lg:text-5xl">
                How Re-Recruit
                <span className="block text-blue-200">Works for You</span>
              </h2>

              <div className="space-y-6">
                <div className="flex items-start space-x-4 group">
                  <div className="flex items-center justify-center w-10 h-10 mt-1 transition-colors duration-300 rounded-lg bg-white/20 group-hover:bg-white/30">
                    <span className="font-bold text-white">1</span>
                  </div>
                  <div>
                    <h3 className="mb-2 text-xl font-semibold">
                      Data Integration
                    </h3>
                    <p className="text-blue-100">
                      Connect your HRIS and external data sources for
                      comprehensive employee insights.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4 group">
                  <div className="flex items-center justify-center w-10 h-10 mt-1 transition-colors duration-300 rounded-lg bg-white/20 group-hover:bg-white/30">
                    <span className="font-bold text-white">2</span>
                  </div>
                  <div>
                    <h3 className="mb-2 text-xl font-semibold">AI Analysis</h3>
                    <p className="text-blue-100">
                      Our proprietary algorithms analyze patterns and predict
                      flight risk with 92% accuracy.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4 group">
                  <div className="flex items-center justify-center w-10 h-10 mt-1 transition-colors duration-300 rounded-lg bg-white/20 group-hover:bg-white/30">
                    <span className="font-bold text-white">3</span>
                  </div>
                  <div>
                    <h3 className="mb-2 text-xl font-semibold">
                      Actionable Insights
                    </h3>
                    <p className="text-blue-100">
                      Receive alerts, reports, and recommendations to retain
                      your top talent.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="p-8 border bg-white/10 backdrop-blur-sm rounded-3xl border-white/20">
                <img
                  src="https://images.unsplash.com/photo-1551434678-e076c223a692?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Analytics dashboard"
                  className="object-cover w-full h-64 mb-6 rounded-2xl"
                />
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/10">
                    <span className="text-sm">Sarah Johnson - Marketing</span>
                    <span className="px-2 py-1 text-xs text-white bg-orange-500 rounded-full">
                      High Risk
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/10">
                    <span className="text-sm">Mike Chen - Engineering</span>
                    <span className="px-2 py-1 text-xs text-white bg-green-500 rounded-full">
                      Low Risk
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute rounded-full -top-40 -right-40 w-80 h-80 bg-white/5 animate-pulse"></div>
          <div className="absolute rounded-full -bottom-40 -left-40 w-96 h-96 bg-white/5 animate-pulse-slow"></div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 via-white to-blue-100">
        <div className="max-w-4xl px-4 mx-auto text-center sm:px-6 lg:px-8">
          <div className="p-12 transition-transform duration-500 transform bg-white border border-blue-100 shadow-2xl rounded-3xl hover:scale-105">
            <h2 className="mb-6 text-4xl font-bold text-gray-900 lg:text-5xl">
              Ready to Transform Your
              <span className="block text-transparent bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text">
                Employee Retention?
              </span>
            </h2>

            <p className="max-w-2xl mx-auto mb-8 text-xl text-gray-600">
              Join hundreds of companies using Re-Recruit to reduce turnover and
              build stronger, more engaged teams.
            </p>

            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link to="/product">
                <button className="flex items-center justify-center px-8 py-4 space-x-2 font-semibold text-white transition-all duration-300 transform shadow-xl group bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl hover:from-blue-700 hover:to-blue-800 hover:scale-105 hover:shadow-2xl">
                  <span>Learn More</span>
                  <ChevronRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </Link>
              <a href="https://calendly.com" />
              <button className="px-8 py-4 font-semibold text-blue-600 transition-all duration-300 transform border-2 border-blue-600 rounded-xl hover:bg-blue-50 hover:scale-105">
                Request a Demo
              </button>
              <a />
            </div>

            <div className="flex items-center justify-center mt-8 space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center space-x-1">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>14-day free trial</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
