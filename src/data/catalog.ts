export type KeyboardStatus = 'IN STOCK' | 'LIMITED BATCH' | 'FLAGSHIP'

export interface SpecItem {
  label: string
  value: string
}

export interface Keyboard {
  id: string
  code: string
  name: string
  tagline: string
  layout: string
  price: number
  image: string
  status: KeyboardStatus
  specs: SpecItem[]
}

export interface Switch {
  id: string
  code: string
  name: string
  type: 'Linear' | 'Tactile' | 'Silent Linear'
  actuationForce: number
  bottomOutForce: number
  preTravel: number
  totalTravel: number
  soundProfile: string
  image: string
  accentColor: string
}

export const KEYBOARDS: readonly Keyboard[] = [
  {
    id: 'mono',
    code: '01 // MONO',
    name: 'WERK-01 MONO',
    tagline: 'Pure form. Zero excess.',
    layout: '65% Compact',
    price: 249,
    image: '/images/series-mono.png',
    status: 'IN STOCK',
    specs: [
      { label: 'Chassis', value: 'Bead-blasted 6063 Aluminum' },
      { label: 'Weight', value: '1.28 kg' },
      { label: 'Mounting', value: 'Silicone Gasket Mount' },
      { label: 'Connectivity', value: 'USB-C / 2.4GHz' },
      { label: 'Battery', value: '4000 mAh' },
      { label: 'Keycaps', value: 'PBT Dye-Sub, Cherry Profile' },
    ],
  },
  {
    id: 'proto',
    code: '02 // PROTO',
    name: 'WERK-02 PROTO',
    tagline: 'Exposed engineering.',
    layout: '75% Translucent',
    price: 289,
    image: '/images/series-proto.png',
    status: 'LIMITED BATCH',
    specs: [
      { label: 'Chassis', value: 'Frosted Polycarbonate CNC' },
      { label: 'PCB', value: 'Matte Grey FR4 PCB' },
      { label: 'Keycaps', value: 'PBT Dye-Sub Technical Legend' },
      { label: 'Mounting', value: 'Silicone Gasket Mount' },
      { label: 'Connectivity', value: 'USB-C / 2.4GHz' },
      { label: 'Weight', value: '0.94 kg' },
    ],
  },
  {
    id: 'cmd',
    code: '03 // CMD',
    name: 'WERK-03 CMD',
    tagline: 'Tactile command workstation.',
    layout: '75% + Macro & OLED',
    price: 399,
    image: '/images/series-cmd.png',
    status: 'FLAGSHIP',
    specs: [
      { label: 'Chassis', value: 'Dark Anodized 6063 Aluminum' },
      { label: 'Modules', value: 'Top OLED Bar, Knurled Encoder, G1–G4 Macro Bank, Side Carry Rail' },
      { label: 'Display', value: '128 × 32 Monochrome OLED' },
      { label: 'Encoder', value: 'Machined 6063, 18 Detents' },
      { label: 'Connectivity', value: 'USB-C / 2.4GHz / Bluetooth 5.2' },
      { label: 'Weight', value: '1.64 kg' },
    ],
  },
]

export const SWITCHES: readonly Switch[] = [
  {
    id: 'linear',
    code: 'SW-01',
    name: 'WERK LINEAR',
    type: 'Linear',
    actuationForce: 45,
    bottomOutForce: 58,
    preTravel: 2.0,
    totalTravel: 3.8,
    soundProfile: 'Deep / Crisp',
    image: '/images/switch-linear.png',
    accentColor: '#6E7175',
  },
  {
    id: 'tactile',
    code: 'SW-02',
    name: 'WERK TACTILE',
    type: 'Tactile',
    actuationForce: 55,
    bottomOutForce: 67,
    preTravel: 1.9,
    totalTravel: 3.6,
    soundProfile: 'Sharp / Mechanical',
    image: '/images/switch-tactile.png',
    accentColor: '#FF5500',
  },
  {
    id: 'silent',
    code: 'SW-03',
    name: 'WERK SILENT',
    type: 'Silent Linear',
    actuationForce: 42,
    bottomOutForce: 52,
    preTravel: 1.8,
    totalTravel: 3.5,
    soundProfile: 'Dampened / Muted',
    image: '/images/switch-silent.png',
    accentColor: '#232528',
  },
]
