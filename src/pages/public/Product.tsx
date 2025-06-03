import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export const Product: React.FC = () => {
  const [formData, setFormData] = useState({
    averageSalary: 100000,
    headcount: 1000,
    turnover: 10,
    recruiterFee: 25,
    jobPostingCost: 500,
    nonProductiveTime: 3,
    managersTime: 1.5,
    trainingCost: 1200
  });

  const [results, setResults] = useState({
    costPerEmployee: 0,
    totalAnnualCost: 0,
    serviceCost: 0,
    employeesToBreakEven: 0,
    employeesLost: 0
  });

  useEffect(() => {
    calculateCosts();
  }, [formData]);

  const calculateCosts = () => {
    const {
      averageSalary,
      headcount,
      turnover,
      recruiterFee,
      jobPostingCost,
      nonProductiveTime,
      managersTime,
      trainingCost
    } = formData;

    const employeesLost = Math.round(headcount * (turnover / 100));
    const recruiterCost = averageSalary * (recruiterFee / 100);
    const productivityLoss = (averageSalary / 12) * nonProductiveTime;
    const managementCost = (averageSalary * 1.5 / 12) * managersTime;
    
    const costPerEmployee = recruiterCost + jobPostingCost + productivityLoss + managementCost + trainingCost;
    const totalAnnualCost = costPerEmployee * employeesLost;
    
    // Calculate service cost and break-even point
    const serviceCost = headcount * 180;
    const employeesToBreakEven = Math.ceil(serviceCost / costPerEmployee);

    setResults({
      costPerEmployee,
      totalAnnualCost,
      serviceCost,
      employeesToBreakEven,
      employeesLost
    });
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getSliderBackground = (value: number, min: number, max: number) => {
    const percentage = ((value - min) / (max - min)) * 100;
    return `linear-gradient(to right, #0099FF ${percentage}%, #E5E7EB ${percentage}%)`;
  };

  const SliderInput: React.FC<{
    name: string;
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    prefix?: string;
    suffix?: string;
  }> = ({ name, label, value, min, max, step, prefix, suffix }) => (
    <div>
      <div className="flex justify-between items-center">
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        <span className="text-sm text-gray-600">
          {prefix && prefix}{value.toLocaleString()}{suffix && suffix}
        </span>
      </div>
      <div className="mt-2">
        <input
          type="range"
          name={name}
          id={name}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleSliderChange}
          className="w-full h-2 rounded-lg appearance-none cursor-pointer"
          style={{
            background: getSliderBackground(value, min, max),
            WebkitAppearance: 'none',
          }}
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
          PEAR = Pro-active Employee Analytical Retention
        </h1>
        <p className="mt-4 text-xl text-gray-500">
          PEAR helps employers retain top talent by analyzing predictive signals of turnover risk.
        </p>
        <p className="mt-2 text-lg text-gray-600">
          Use this calculator to see how much employee turnover is costing your organization.
        </p>
      </div>

      <div className="mt-12">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Turnover Cost Calculator
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Adjust the sliders below to calculate the true cost of employee turnover for your organization.
            </p>

            <style>
              {`
                input[type="range"]::-webkit-slider-thumb {
                  -webkit-appearance: none;
                  appearance: none;
                  width: 16px;
                  height: 16px;
                  background: #0099FF;
                  border-radius: 50%;
                  cursor: pointer;
                  border: 2px solid white;
                  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
                }

                input[type="range"]::-moz-range-thumb {
                  width: 16px;
                  height: 16px;
                  background: #0099FF;
                  border-radius: 50%;
                  cursor: pointer;
                  border: 2px solid white;
                  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
                }

                input[type="range"]:focus {
                  outline: none;
                }

                input[type="range"]:focus::-webkit-slider-thumb {
                  box-shadow: 0 0 0 3px rgba(0, 153, 255, 0.2);
                }

                input[type="range"]:focus::-moz-range-thumb {
                  box-shadow: 0 0 0 3px rgba(0, 153, 255, 0.2);
                }
              `}
            </style>

            <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
              <SliderInput
                name="averageSalary"
                label="Average Salary"
                value={formData.averageSalary}
                min={30000}
                max={300000}
                step={5000}
                prefix="$"
              />

              <SliderInput
                name="headcount"
                label="Employee Headcount"
                value={formData.headcount}
                min={100}
                max={10000}
                step={100}
              />

              <SliderInput
                name="turnover"
                label="Annual Turnover"
                value={formData.turnover}
                min={1}
                max={50}
                step={1}
                suffix="%"
              />

              <SliderInput
                name="recruiterFee"
                label="Recruiter Fee"
                value={formData.recruiterFee}
                min={5}
                max={50}
                step={1}
                suffix="%"
              />

              <SliderInput
                name="jobPostingCost"
                label="Job Posting Cost"
                value={formData.jobPostingCost}
                min={0}
                max={5000}
                step={100}
                prefix="$"
              />

              <SliderInput
                name="nonProductiveTime"
                label="Non-Productive Time"
                value={formData.nonProductiveTime}
                min={0.5}
                max={12}
                step={0.5}
                suffix=" months"
              />

              <SliderInput
                name="managersTime"
                label="Manager's Time"
                value={formData.managersTime}
                min={0.5}
                max={6}
                step={0.5}
                suffix=" months"
              />

              <SliderInput
                name="trainingCost"
                label="Training Cost"
                value={formData.trainingCost}
                min={0}
                max={10000}
                step={100}
                prefix="$"
              />
            </div>

            <div className="mt-8 bg-gradient-to-r from-[#0099FF]/10 to-[#003366]/10 p-6 rounded-lg">
              <h4 className="text-lg font-medium text-gray-900">Results</h4>
              <dl className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Cost Per Employee</dt>
                  <dd className="mt-1 text-3xl font-semibold text-[#0099FF]">
                    {formatCurrency(results.costPerEmployee)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Total Annual Turnover Cost</dt>
                  <dd className="mt-1 text-3xl font-semibold text-[#0099FF]">
                    {formatCurrency(results.totalAnnualCost)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-4 bg-green-50 border-l-4 border-green-400 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <div className="h-5 w-5 text-green-400" aria-hidden="true">✓</div>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">
                    You lose {results.employeesLost} employees per year at your current turnover rate.
                  </p>
                  <p className="text-sm text-green-700">
                    Annual service cost: {formatCurrency(results.serviceCost)} ({formatCurrency(180)} per employee - That's less than a coffee a day!)
                  </p>
                  <p className="mt-2 text-sm text-green-700">
                    Re-Recruiting just {results.employeesToBreakEven} {results.employeesToBreakEven === 1 ? 'employee' : 'employees'} alone justifies our software!
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 text-sm text-gray-500 italic">
              *Sources: SHRM recruiting benchmarks, ATD training report, HBR onboarding research, BLS turnover and salary statistics, McKinsey productivity analysis
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-semibold text-gray-900">Ready to see PEAR in action?</h2>
        <p className="mt-4 text-lg text-gray-500">
          Schedule a personalized demo to see how our platform can help your organization reduce turnover.
        </p>
        <div className="mt-8">
          <a
            href="https://calendly.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-[#0099FF] to-[#003366] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0099FF]"
          >
            Schedule a Demo
          </a>
        </div>
      </div>
    </div>
  );
};