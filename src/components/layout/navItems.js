import { LayoutDashboard, GraduationCap, Calendar, Columns3, Award, PartyPopper, Printer, Settings, UserRound, Users } from 'lucide-react'

// `group` is the part of the sidebar it sits in; the last one is pinned to the bottom.
// `tab` marks what gets a place in the tab bar on phones.
export const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, group: 'plan', end: true, tab: true },
  { to: '/colleges', label: 'Colleges', icon: GraduationCap, group: 'plan', tab: true },
  { to: '/compare', label: 'Compare', icon: Columns3, group: 'plan' },
  { to: '/timeline', label: 'Timeline', icon: Calendar, group: 'plan', tab: true },
  { to: '/scholarships', label: 'Scholarships', icon: Award, group: 'more', tab: true },
  { to: '/recommenders', label: 'Recommenders', icon: Users, group: 'more' },
  { to: '/offers', label: 'Offers', icon: PartyPopper, group: 'more' },
  { to: '/summary', label: 'Print or share', icon: Printer, group: 'more' },
  { to: '/profile', label: 'My profile', icon: UserRound, group: 'you' },
  { to: '/settings', label: 'Settings', icon: Settings, group: 'you' },
]
