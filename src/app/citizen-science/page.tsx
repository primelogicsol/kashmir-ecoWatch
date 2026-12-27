'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Users, Eye, Camera, Book, ArrowRight, Heart, Shield,
  CheckCircle, Award, MapPin, Calendar, TrendingUp, ChevronRight,
  Route, FileCheck, Search, Layers, BookOpen
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Heading } from '@/components/common/Heading';
import Link from 'next/link';
import { KewBrandIdentity } from '@/components/common/KewBrandIdentity';
import {
  formatVerifiedDbCount,
  useVerifiedParticipationMetrics,
} from '@/hooks/useVerifiedParticipationMetrics';

const programs = [
  {
    id: 'wildlife-monitoring',
    title: 'Wildlife Monitoring',
    description: 'Track and document wildlife populations, distributions, and behavioral patterns across Kashmir\'s ecosystems',
    icon: Eye,
    color: 'from-emerald-500 to-teal-600',
    route: '/citizen-science/wildlife-monitoring',
    volunteers: 234,
    activities: ['Species sighting documentation', 'Population trend tracking', 'Habitat condition assessment', 'Migration pattern recording'],
    cta: 'Start Monitoring',
  },
  {
    id: 'photo-documentation',
    title: 'Photo Documentation',
    description: 'Capture seasonal changes, species records, habitat conditions, and environmental changes through geotagged photography',
    icon: Camera,
    color: 'from-blue-500 to-indigo-600',
    route: '/citizen-science/photo-documentation',
    volunteers: 189,
    activities: ['Seasonal landscape photography', 'Species photo records', 'Habitat change documentation', 'Wetland condition photos'],
    cta: 'Start Documenting',
  },
  {
    id: 'data-verification',
    title: 'Data Verification',
    description: 'Review and validate community-submitted observations, species records, and environmental data for accuracy',
    icon: CheckCircle,
    color: 'from-violet-500 to-purple-600',
    route: '/citizen-science/data-verification',
    volunteers: 67,
    activities: ['Species identification review', 'Location accuracy verification', 'Evidence quality assessment', 'Duplicate flagging'],
    cta: 'Start Verifying',
  },
  {
    id: 'community-outreach',
    title: 'Community Outreach',
    description: 'Engage local communities in conservation awareness, environmental monitoring training, and citizen science programs',
    icon: Users,
    color: 'from-amber-500 to-orange-600',
    route: '/citizen-science/community-outreach',
    volunteers: 145,
    activities: ['Community workshops', 'School programs', 'Field training sessions', 'District participation drives'],
    cta: 'Join Outreach',
  },
  {
    id: 'water-monitoring',
    title: 'Water Body Monitoring',
    description: 'Monitor lakes, rivers, springs, and wetlands for changes in water quality, levels, and aquatic health',
    icon: Route,
    color: 'from-cyan-500 to-blue-600',
    route: '/water-systems',
    volunteers: 98,
    activities: ['Lake level observation', 'Stream health recording', 'Water colour & turbidity', 'Aquatic species sighting'],
    cta: 'Monitor Water',
  },
  {
    id: 'hazard-reporting',
    title: 'Hazard & Incident Reporting',
    description: 'Report forest fires, floods, landslides, and pollution events in real time to support rapid environmental response',
    icon: Shield,
    color: 'from-orange-500 to-red-600',
    route: '/report-issue',
    volunteers: 112,
    activities: ['Forest fire alerts', 'Flood boundary observation', 'Landslide early reporting', 'Pollution event documentation'],
    cta: 'Report Hazard',
  },
];

const contributorBenefits = [
  { icon: Award, title: 'Recognition Tiers', description: 'Progress from Observer to Steward based on contribution volume and verification status', route: '/contribute' },
  { icon: MapPin, title: 'District Rankings', description: 'See your district\'s participation rank and compete in community conservation goals', route: '/citizen-science' },
  { icon: Calendar, title: 'Contribution History', description: 'Track all your submissions, verification status, and impact over time', route: '/contribute' },
  { icon: Shield, title: 'Verified Contributor Badge', description: 'Earn trust levels that give your submissions priority review and display status', route: '/contribute' },
];

const participationWorkflow = [
  { icon: FileCheck, label: 'Choose a Program', description: 'Select from Wildlife Monitoring, Photo Documentation, Data Verification, or Community Outreach', color: 'text-blue-400' },
  { icon: BookOpen, label: 'Review Guidelines', description: 'Learn contribution standards, evidence requirements, and review expectations', color: 'text-amber-400' },
  { icon: Users, label: 'Join as Contributor', description: 'Participate as an individual, researcher, institution, NGO, or field team', color: 'text-emerald-400' },
  { icon: Search, label: 'Submit & Contribute', description: 'Make observations, upload evidence, and submit through the appropriate workflow', color: 'text-purple-400' },
  { icon: Layers, label: 'Review & Recognition', description: 'Contributions move through Community → Expert → Authority verification tiers', color: 'text-orange-400' },
];

const districtLeaders = [
  { district: 'Srinagar', statusLabel: 'Registration Open' },
  { district: 'Anantnag', statusLabel: 'Registration Open' },
  { district: 'Baramulla', statusLabel: 'Registration Open' },
  { district: 'Pulwama', statusLabel: 'Registration Open' },
  { district: 'Kulgam', statusLabel: 'Registration Open' },
  { district: 'Ganderbal', statusLabel: 'Registration Open' },
];

export default function CitizenSciencePage() {
  const verifiedState = useVerifiedParticipationMetrics();
  const verifiedVolunteersDisplay = formatVerifiedDbCount(
    verifiedState,
    (m) => m.verifiedContributorsCount,
    '0'
  );
  const verifiedObsDisplay = formatVerifiedDbCount(
    verifiedState,
    (m) => m.verifiedObservationsCount,
    '0'
  );

  return (
    <main className="min-h-screen bg-slate-950">
      <Heading
        breadcrumbs={[{ label: 'Contribute', href: '/contribute' }, { label: 'Citizen Science' }]}
        title={<>
            <KewBrandIdentity />
            <span className="block whitespace-normal break-words leading-[1.12] overflow-visible bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">Citizen Science</span>
          </>}
        subtitle="Participate across 6 structured community observation programs spanning 46 Western Himalayan operational districts — contributing geotagged field observations, data verification, and conservation stewardship."
        icon={<Users className="w-6 h-6 text-emerald-400" />}
        label="Community Science Program"
        actions={
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <Link href="/submit-observation">
              <Button size="lg" className="bg-gradient-to-r from-emerald-600 to-emerald-500">
                <Camera className="w-5 h-5 mr-2" />
                Start Contributing
              </Button>
            </Link>
            <Link href="/research-opportunities/field-research">
              <Button size="lg" variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20">
                Advance to Scientific Field Research
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/contribute">
              <Button size="lg" variant="outline" className="border-white/20 text-white">
                Explore All Paths
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        }
      />

      {/* Stats */}
      <section className="py-12 border-y border-white/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-center">
              <div className="text-4xl font-bold text-emerald-400 mb-1">{verifiedVolunteersDisplay}</div>
              <div className="text-sm text-white font-semibold">Verified Volunteers</div>
              <div className="text-xs text-slate-400 mt-0.5">Registration Open</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="text-center">
              <div className="text-4xl font-bold text-blue-400 mb-1">{verifiedObsDisplay}</div>
              <div className="text-sm text-white font-semibold">Verified Submissions</div>
              <div className="text-xs text-slate-400 mt-0.5">Awaiting Verified Contributions</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }} className="text-center">
              <div className="text-4xl font-bold text-amber-400 mb-1">46</div>
              <div className="text-sm text-white font-semibold">Operational Districts</div>
              <div className="text-xs text-slate-400 mt-0.5">5 Subregions Eligible</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="text-center">
              <div className="text-4xl font-bold text-violet-400 mb-1">6</div>
              <div className="text-sm text-white font-semibold">Structured Programs</div>
              <div className="text-xs text-slate-400 mt-0.5">Open Enrollment</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How Participation Works */}
      <section className="py-8 md:py-12">
        <div className="container mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-4xl mx-auto"
          >
            <Card className="glass-intense border-white/10 p-6">
              <div className="flex items-start gap-3 mb-4">
                <Route className="w-6 h-6 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-lg font-bold text-white mb-2">How Participation Works</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Choose a program, review the contribution guidelines, join as an individual or affiliated participant, 
                    and contribute through the appropriate observation, documentation, verification, or outreach pathway.
                  </p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/10">
                <h3 className="text-sm font-bold text-white mb-3">Participation Workflow</h3>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {participationWorkflow.map((step, idx) => (
                    <div key={step.label} className="flex flex-col items-start gap-2">
                      <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0`}>
                        <step.icon className={`w-4 h-4 ${step.color}`} />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">{step.label}</div>
                        <div className="text-xs text-slate-400">{step.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/10 mt-4">
                <div className="flex items-start gap-2 text-sm text-slate-400">
                  <Shield className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                  <p>
                    Contributors may join as <span className="text-white font-medium">Individuals</span>, 
                    <span className="text-white font-medium"> Researchers</span>, 
                    <span className="text-white font-medium"> Institutions</span>, 
                    <span className="text-white font-medium"> NGOs</span>, 
                    <span className="text-white font-medium"> Field Teams</span>, or 
                    <span className="text-white font-medium"> Monitoring Networks</span>.
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Programs */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Participation Programs</h2>
            <p className="text-slate-400">Choose a program matching your interests and expertise</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {programs.map((program, index) => (
              <motion.div
                key={program.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="h-full min-w-0"
              >
                <Link href={program.route} className="block h-full no-underline">
                  <div className="kew-card-shell kew-card-shell--interactive group h-full">
                    <div className="kew-card-top-row">
                      <div className="kew-card-icon-box bg-emerald-500/15 border-emerald-500/30 text-emerald-400">
                        <program.icon className="w-5 h-5" />
                      </div>
                      <Badge variant="outline" size="sm" className="text-xs">Registration Open</Badge>
                    </div>

                    <h3 className="kew-card-title">{program.title}</h3>
                    <p className="kew-card-desc">{program.description}</p>

                    <ul className="space-y-1.5">
                      {program.activities.map((activity, i) => (
                        <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                          <span className="text-emerald-400 mt-0.5">•</span>
                          <span>{activity}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-2">
                      <Button
                        size="sm"
                        className={`w-full bg-gradient-to-r ${program.color} hover:opacity-90 text-white text-sm`}
                      >
                        <span>{program.cta}</span>
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How to Participate */}
      <section className="py-16 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">How to Participate</h2>
            <p className="text-slate-400">Everything you need to know about joining the citizen science program</p>
          </motion.div>
          <Card className="glass-intense border-white/10 p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2"><span className="text-emerald-400">1.</span> Who Can Join?</h3>
                <p className="text-sm text-slate-400">Anyone — students, researchers, nature enthusiasts, and community members. No formal qualifications needed.</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2"><span className="text-emerald-400">2.</span> Login Required?</h3>
                <p className="text-sm text-slate-400">Yes, create an account to track your contributions, earn badges, and access verification queues.</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2"><span className="text-emerald-400">3.</span> How Contributions Are Reviewed</h3>
                <p className="text-sm text-slate-400">Every submission goes through Community → Expert → Authority verification tiers for quality assurance.</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2"><span className="text-emerald-400">4.</span> What to Submit</h3>
                <p className="text-sm text-slate-400">Species sightings, photo evidence, data reviews, or community outreach participation — choose your path.</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Contributor Benefits</h2>
            <p className="text-slate-400">What you gain from participating in the citizen science program</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contributorBenefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Link href={benefit.route} className="block h-full">
                  <Card className="glass-intense border-white/10 hover:border-white/20 transition-all p-5 text-center h-full group">
                    <benefit.icon className="w-8 h-8 text-emerald-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="text-sm font-bold text-white mb-2">{benefit.title}</h3>
                    <p className="text-xs text-slate-400">{benefit.description}</p>
                    <div className="mt-3 text-xs text-emerald-400 flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      Explore <ArrowRight className="w-3 h-3" />
                    </div>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* District Rankings */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">District Onboarding Hubs</h2>
            <p className="text-slate-400">District-level community observation hubs open for verified contributor enrollment</p>
          </motion.div>

          <Card className="glass-intense border-white/10 p-6">
            <div className="space-y-4">
              {districtLeaders.map((item, index) => (
                <Link
                  key={item.district}
                  href={`/citizen-science?district=${item.district.toLowerCase()}`}
                  className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 last:pb-0 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-500 w-6 text-center">#{index + 1}</span>
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-medium text-white">{item.district}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="success" size="sm">
                      {item.statusLabel}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="container mx-auto px-6">
          <Card className="glass-intense border-white/10 overflow-hidden p-0">
            <div className="relative p-8 sm:p-12 text-center">
              
              <div className="relative z-10">
                <Heart className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-white mb-4">Make a Difference</h2>
                <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
                  Your observations help build a comprehensive picture of Kashmir&apos;s environment
                  for better conservation decisions, policy-making, and public awareness
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
                  <Link href="/submit-observation">
                    <Button size="lg" className="bg-gradient-to-r from-emerald-500 to-teal-600">
                      <Camera className="w-5 h-5 mr-2" />
                      Submit Your First Sighting
                    </Button>
                  </Link>
                  <Link href="/report-issue">
                    <Button size="lg" variant="outline" className="border-white/20 text-white">
                      <ArrowRight className="w-5 h-5 mr-2" />
                      Report an Issue
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      
    </main>
  );
}
