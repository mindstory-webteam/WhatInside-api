import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { Category, StorageLocation } from '@/api/types';

/**
 * WhatInside illustrated icons — small, colourful "3D" pictures (gradients, highlights and a
 * soft shadow) for menus, cards and product placeholders. Original artwork, drawn on a
 * 64×64 grid in the brand palette so they sit naturally next to the green UI.
 */
export type IlloName =
  | 'fridge' | 'freezer' | 'pantry' | 'other' | 'scan' | 'barcode' | 'manual' | 'bell' | 'cart' | 'calendar'
  | 'box' | 'alert' | 'chart' | 'family' | 'shield' | 'home' | 'profile' | 'search' | 'logout' | 'leaf' | 'clock'
  | 'trash' | 'milk' | 'fish' | 'apple' | 'bread' | 'bottle' | 'grains' | 'cookie' | 'sauce' | 'spray' | 'lotion'
  | 'pill' | 'ice' | 'message' | 'lock' | 'key';

export const CATEGORY_ILLO: Record<Category, IlloName> = {
  dairy: 'milk', meat_seafood: 'fish', produce: 'apple', bakery: 'bread', beverages: 'bottle', frozen: 'ice',
  grains: 'grains', snacks: 'cookie', condiments: 'sauce', household: 'spray', personal_care: 'lotion', medicine: 'pill',
  other: 'box',
};

export const STORAGE_ILLO: Record<StorageLocation, IlloName> = {
  refrigerator: 'fridge', freezer: 'freezer', pantry: 'pantry', other: 'other',
};

type ArtFn = (id: (k: string) => string) => React.ReactNode;
const u = (id: (k: string) => string, k: string) => `url(#${id(k)})`;

/** Soft ground shadow under every picture. */
const shadow = <Ellipse cx={32} cy={58} rx={19} ry={3.6} fill="#0B2A17" opacity={0.14} />;
/** Glossy highlight streak. */
const shine = (d: string) => <Path d={d} fill="#FFFFFF" opacity={0.38} />;

const ART: Record<IlloName, ArtFn> = {
  fridge: (id) => (
    <>
      {shadow}
      <Rect x={14} y={4} width={36} height={52} rx={9} fill={u(id, 'mint')} />
      <Rect x={42} y={4} width={8} height={52} rx={4} fill="#7FBF8E" opacity={0.45} />
      <Rect x={14} y={21} width={36} height={3} fill="#5FA571" opacity={0.6} />
      <Rect x={19} y={10} width={4.5} height={8} rx={2.2} fill={u(id, 'deep')} />
      <Rect x={19} y={29} width={4.5} height={15} rx={2.2} fill={u(id, 'deep')} />
      <Circle cx={36} cy={13} r={4} fill={u(id, 'red')} />
      <Rect x={30} y={31} width={12} height={9} rx={2.5} fill="#FFFFFF" />
      <Rect x={32} y={34} width={8} height={2} rx={1} fill="#7FD37E" />
      <Path d="M29 50 c3 -6 10 -6 13 -3 c-4 0 -7 2 -8 6 z" fill={u(id, 'green')} />
      {shine('M17 8 h7 a4 4 0 0 0 -4 4 v40 h-3 z')}
    </>
  ),
  freezer: (id) => (
    <>
      {shadow}
      <Rect x={10} y={14} width={44} height={40} rx={9} fill={u(id, 'ice')} />
      <Rect x={10} y={14} width={44} height={12} rx={6} fill={u(id, 'iceDeep')} />
      <G stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round">
        <Path d="M32 31 v18 M24.5 35.5 l15 9 M24.5 44.5 l15 -9" />
      </G>
      <Rect x={26} y={18} width={12} height={4} rx={2} fill="#FFFFFF" opacity={0.9} />
      {shine('M14 28 h6 v22 a4 4 0 0 1 -6 -3 z')}
    </>
  ),
  pantry: (id) => (
    <>
      {shadow}
      <Rect x={14} y={18} width={36} height={38} rx={10} fill={u(id, 'glass')} />
      <Circle cx={24} cy={44} r={5} fill={u(id, 'copper')} />
      <Circle cx={34} cy={47} r={5} fill={u(id, 'copper')} />
      <Circle cx={41} cy={40} r={5} fill={u(id, 'copper')} />
      <Circle cx={29} cy={37} r={5} fill={u(id, 'copper')} />
      <Rect x={12} y={10} width={40} height={10} rx={4} fill={u(id, 'amber')} />
      <Rect x={20} y={27} width={24} height={7} rx={2} fill="#FFFFFF" opacity={0.9} />
      {shine('M17 22 h5 v28 a4 4 0 0 1 -5 -4 z')}
    </>
  ),
  other: (id) => ART.box(id),
  scan: (id) => (
    <>
      {shadow}
      <Rect x={17} y={4} width={30} height={52} rx={8} fill={u(id, 'deep')} />
      <Rect x={20} y={10} width={24} height={40} rx={4} fill="#FFFFFF" />
      <Rect x={24} y={16} width={16} height={22} rx={2} fill="#FFE7B3" />
      <Rect x={26} y={26} width={12} height={4} rx={1} fill="#7CCB7E" />
      <G stroke="#3FA34D" strokeWidth={2.4} strokeLinecap="round" fill="none">
        <Path d="M23 18 v-4 h4 M37 14 h4 v4 M41 36 v4 h-4 M27 40 h-4 v-4" />
      </G>
      <Rect x={22} y={27} width={20} height={1.6} rx={0.8} fill={u(id, 'amber')} />
      <Rect x={28} y={44} width={8} height={2.4} rx={1.2} fill="#CFE3D4" />
      {shine('M20 6 h7 l-7 9 z')}
    </>
  ),
  barcode: (id) => (
    <>
      {shadow}
      <Path d="M8 18 a6 6 0 0 1 6 -6 h30 l12 12 v22 a6 6 0 0 1 -6 6 h-36 a6 6 0 0 1 -6 -6 z" fill={u(id, 'amber')} />
      <Circle cx={47} cy={22} r={3} fill="#FFFFFF" />
      <Rect x={14} y={22} width={26} height={24} rx={3} fill="#FFFFFF" />
      <G fill="#2C4A38">
        <Rect x={17} y={26} width={2} height={16} /><Rect x={21} y={26} width={1} height={16} />
        <Rect x={24} y={26} width={3} height={16} /><Rect x={29} y={26} width={1} height={16} />
        <Rect x={32} y={26} width={2} height={16} /><Rect x={36} y={26} width={1.5} height={16} />
      </G>
      {shine('M11 18 a4 4 0 0 1 4 -4 h12 l-3 4 z')}
    </>
  ),
  manual: (id) => (
    <>
      {shadow}
      <Rect x={12} y={9} width={34} height={47} rx={6} fill={u(id, 'copper')} />
      <Rect x={16} y={14} width={26} height={38} rx={3} fill="#FFFFFF" />
      <Rect x={22} y={6} width={14} height={8} rx={3} fill={u(id, 'deep')} />
      <G fill="#CFE3D4">
        <Rect x={20} y={21} width={18} height={3} rx={1.5} /><Rect x={20} y={28} width={14} height={3} rx={1.5} />
        <Rect x={20} y={35} width={16} height={3} rx={1.5} />
      </G>
      <G transform="rotate(40 44 36)">
        <Rect x={40} y={14} width={8} height={32} rx={2} fill={u(id, 'amber')} />
        <Path d="M40 46 h8 l-4 7 z" fill="#F4D9B5" />
        <Path d="M42.6 50.6 h2.8 l-1.4 2.4 z" fill="#2C4A38" />
        <Rect x={40} y={14} width={8} height={4} rx={2} fill="#E5484D" />
      </G>
    </>
  ),
  bell: (id) => (
    <>
      {shadow}
      <Path d="M32 8 c-11 0 -17 9 -17 19 v10 l-5 7 h44 l-5 -7 v-10 c0 -10 -6 -19 -17 -19 z" fill={u(id, 'amber')} />
      <Circle cx={32} cy={7} r={3.5} fill={u(id, 'amberDeep')} />
      <Path d="M25 47 a7 7 0 0 0 14 0 z" fill={u(id, 'amberDeep')} />
      <Rect x={10} y={42} width={44} height={5} rx={2.5} fill={u(id, 'amberDeep')} />
      {shine('M21 26 c0 -7 4 -12 9 -13 c-3 3 -5 8 -5 14 v10 h-4 z')}
      <Circle cx={50} cy={13} r={6} fill="#E5484D" />
      <Rect x={49} y={9.5} width={2} height={4.5} rx={1} fill="#FFFFFF" />
      <Circle cx={50} cy={16} r={1.1} fill="#FFFFFF" />
    </>
  ),
  cart: (id) => (
    <>
      {shadow}
      <Circle cx={25} cy={20} r={8} fill={u(id, 'red')} />
      <Path d="M25 12 q2 -4 6 -4" stroke="#2C4A38" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Rect x={30} y={13} width={16} height={14} rx={6} fill={u(id, 'copper')} />
      <Path d="M6 14 h7 l6 28 h30 l5 -20 h-38" fill="none" stroke={u(id, 'deep')} strokeWidth={4} strokeLinejoin="round"
            strokeLinecap="round" />
      <Path d="M15 24 h37 l-4 16 h-29 z" fill={u(id, 'green')} />
      <Circle cx={23} cy={50} r={4.5} fill="#2C4A38" />
      <Circle cx={45} cy={50} r={4.5} fill="#2C4A38" />
      {shine('M18 26 h10 l-1 4 h-8 z')}
    </>
  ),
  calendar: (id) => (
    <>
      {shadow}
      <Rect x={9} y={11} width={46} height={44} rx={9} fill="#FFFFFF" />
      <Path d="M9 20 a9 9 0 0 1 9 -9 h28 a9 9 0 0 1 9 9 v4 h-46 z" fill={u(id, 'red')} />
      <Rect x={20} y={6} width={5} height={11} rx={2.5} fill="#2C4A38" />
      <Rect x={39} y={6} width={5} height={11} rx={2.5} fill="#2C4A38" />
      <G fill="#DCE8DF">
        <Rect x={15} y={30} width={7} height={6} rx={2} /><Rect x={25} y={30} width={7} height={6} rx={2} />
        <Rect x={15} y={40} width={7} height={6} rx={2} /><Rect x={25} y={40} width={7} height={6} rx={2} />
      </G>
      <Circle cx={43} cy={41} r={9} fill={u(id, 'amber')} />
      <Path d="M40 38.5 a3 3 0 1 1 4 2.8 v2" stroke="#FFFFFF" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Circle cx={44} cy={46.5} r={1.4} fill="#FFFFFF" />
    </>
  ),
  box: (id) => (
    <>
      {shadow}
      <Path d="M8 22 l24 -10 l24 10 v26 l-24 9 l-24 -9 z" fill={u(id, 'copper')} />
      <Path d="M8 22 l24 9 l24 -9 l-24 -10 z" fill="#F2C49B" />
      <Path d="M32 31 v26" stroke="#A3552C" strokeWidth={1.5} opacity={0.6} />
      <Path d="M18 18 l24 9 v8 l-5 -2 v-5 l-24 -9 z" fill="#FFFFFF" opacity={0.75} />
      {shine('M10 25 l6 2 v18 l-6 -2 z')}
    </>
  ),
  alert: (id) => (
    <>
      {shadow}
      <Path d="M32 6 l25 44 a4 4 0 0 1 -3.5 6 h-43 a4 4 0 0 1 -3.5 -6 z" fill={u(id, 'red')} />
      <Rect x={29} y={22} width={6} height={18} rx={3} fill="#FFFFFF" />
      <Circle cx={32} cy={47} r={3.4} fill="#FFFFFF" />
      {shine('M30 11 l-10 18 l3 1 l9 -16 z')}
    </>
  ),
  chart: (id) => (
    <>
      {shadow}
      <Rect x={8} y={50} width={48} height={5} rx={2.5} fill="#CFE3D4" />
      <Rect x={12} y={32} width={10} height={18} rx={3} fill={u(id, 'amber')} />
      <Rect x={27} y={20} width={10} height={30} rx={3} fill={u(id, 'green')} />
      <Rect x={42} y={10} width={10} height={40} rx={3} fill={u(id, 'deep')} />
      <Path d="M12 26 l14 -10 l12 6 l14 -14" stroke="#E5484D" strokeWidth={3} fill="none" strokeLinecap="round"
            strokeLinejoin="round" />
      {shine('M28 22 h3 v26 h-3 z')}
    </>
  ),
  family: (id) => (
    <>
      {shadow}
      <Circle cx={22} cy={20} r={8} fill={u(id, 'amber')} />
      <Path d="M8 50 c0 -10 6 -17 14 -17 s14 7 14 17 z" fill={u(id, 'amber')} />
      <Circle cx={42} cy={22} r={9} fill={u(id, 'green')} />
      <Path d="M26 54 c0 -11 7 -19 16 -19 s16 8 16 19 z" fill={u(id, 'green')} />
      {shine('M37 17 a6 6 0 0 1 6 -4 a5 5 0 0 0 -3 6 z')}
    </>
  ),
  shield: (id) => (
    <>
      {shadow}
      <Path d="M32 5 l21 8 v15 c0 14 -9 23 -21 28 c-12 -5 -21 -14 -21 -28 v-15 z" fill={u(id, 'green')} />
      <Path d="M32 5 l21 8 v15 c0 14 -9 23 -21 28 z" fill={u(id, 'deep')} opacity={0.35} />
      <Path d="M22 30 l7 7 l13 -14" stroke="#FFFFFF" strokeWidth={4.5} fill="none" strokeLinecap="round"
            strokeLinejoin="round" />
      {shine('M16 15 l10 -4 v4 l-7 3 v10 h-3 z')}
    </>
  ),
  home: (id) => (
    <>
      {shadow}
      <Path d="M12 30 l20 -16 l20 16 v24 h-40 z" fill={u(id, 'cream')} />
      <Path d="M6 31 l26 -21 l26 21 l-4 4 l-22 -18 l-22 18 z" fill={u(id, 'red')} />
      <Rect x={26} y={38} width={12} height={16} rx={3} fill={u(id, 'copper')} />
      <Rect x={16} y={36} width={7} height={7} rx={1.5} fill="#8EC5FF" />
      <Rect x={41} y={36} width={7} height={7} rx={1.5} fill="#8EC5FF" />
      <Path d="M44 14 h6 v10 l-6 -5 z" fill="#2C4A38" />
    </>
  ),
  profile: (id) => (
    <>
      {shadow}
      <Circle cx={32} cy={30} r={24} fill={u(id, 'green')} />
      <Circle cx={32} cy={24} r={9} fill="#FFFFFF" />
      <Path d="M15 46 c3 -8 9 -12 17 -12 s14 4 17 12 a24 24 0 0 1 -34 0 z" fill="#FFFFFF" />
      {shine('M16 18 a18 18 0 0 1 12 -9 a20 20 0 0 0 -9 12 z')}
    </>
  ),
  search: (id) => (
    <>
      {shadow}
      <Rect x={36} y={36} width={9} height={22} rx={4.5} fill={u(id, 'copper')} transform="rotate(-45 40.5 47)" />
      <Circle cx={27} cy={26} r={18} fill={u(id, 'amber')} />
      <Circle cx={27} cy={26} r={12.5} fill="#E8F6FF" />
      {shine('M20 18 a9 9 0 0 1 8 -4 a7 7 0 0 0 -5 6 z')}
    </>
  ),
  logout: (id) => (
    <>
      {shadow}
      <Rect x={10} y={6} width={30} height={50} rx={5} fill={u(id, 'copper')} />
      <Rect x={14} y={10} width={22} height={42} rx={3} fill="#F2C49B" />
      <Circle cx={31} cy={32} r={2.4} fill="#2C4A38" />
      <Path d="M36 32 h20 M48 24 l8 8 l-8 8" stroke={u(id, 'deep')} strokeWidth={5} fill="none" strokeLinecap="round"
            strokeLinejoin="round" />
    </>
  ),
  leaf: (id) => (
    <>
      {shadow}
      <Path d="M12 50 c0 -26 16 -40 42 -42 c0 26 -14 42 -42 42 z" fill={u(id, 'green')} />
      <Path d="M14 48 c10 -12 20 -22 34 -34" stroke="#FFFFFF" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
      {shine('M20 36 c2 -10 8 -18 18 -22 c-8 6 -13 14 -15 23 z')}
    </>
  ),
  clock: (id) => (
    <>
      {shadow}
      <Circle cx={32} cy={30} r={24} fill={u(id, 'amber')} />
      <Circle cx={32} cy={30} r={18} fill="#FFFFFF" />
      <Path d="M32 19 v12 l8 5" stroke="#2C4A38" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={32} cy={31} r={2.4} fill="#E5484D" />
    </>
  ),
  trash: (id) => (
    <>
      {shadow}
      <Path d="M14 18 h36 l-4 36 a4 4 0 0 1 -4 3 h-20 a4 4 0 0 1 -4 -3 z" fill={u(id, 'red')} />
      <Rect x={10} y={11} width={44} height={8} rx={4} fill="#D93A3A" />
      <Rect x={26} y={6} width={12} height={6} rx={3} fill="#2C4A38" />
      <G fill="#FFFFFF" opacity={0.75}>
        <Rect x={23} y={25} width={3.5} height={24} rx={1.7} /><Rect x={30.2} y={25} width={3.5} height={24} rx={1.7} />
        <Rect x={37.5} y={25} width={3.5} height={24} rx={1.7} />
      </G>
    </>
  ),
  milk: (id) => (
    <>
      {shadow}
      <Path d="M18 22 l6 -10 h16 l6 10 v32 h-28 z" fill="#FFFFFF" />
      <Path d="M24 12 h16 l6 10 h-28 z" fill={u(id, 'ice')} />
      <Rect x={22} y={5} width={20} height={7} rx={2} fill="#3B7BD8" />
      <Rect x={18} y={30} width={28} height={14} fill={u(id, 'ice')} />
      <Path d="M24 39 c3 -4 6 -4 8 0 c2 -4 5 -4 8 0" stroke="#FFFFFF" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Path d="M18 22 v32 h4 v-32 z" fill="#0B2A17" opacity={0.06} />
    </>
  ),
  fish: (id) => (
    <>
      {shadow}
      <Path d="M8 32 c8 -14 26 -17 38 -6 l10 -8 v28 l-10 -8 c-12 11 -30 8 -38 -6 z" fill={u(id, 'ice')} />
      <Circle cx={20} cy={29} r={3} fill="#FFFFFF" />
      <Circle cx={20} cy={29} r={1.5} fill="#2C4A38" />
      <Path d="M30 22 c3 4 3 14 0 18" stroke="#FFFFFF" strokeWidth={2.4} fill="none" opacity={0.8} />
      {shine('M14 28 c6 -8 16 -10 24 -6 c-9 -1 -17 2 -22 8 z')}
    </>
  ),
  apple: (id) => (
    <>
      {shadow}
      <Path d="M32 18 c-6 -5 -22 -4 -22 14 c0 14 10 24 16 24 c3 0 4 -2 6 -2 s3 2 6 2 c6 0 16 -10 16 -24 c0 -18 -16 -19 -22 -14 z"
            fill={u(id, 'red')} />
      <Path d="M32 18 c0 -6 2 -10 6 -12" stroke="#7A4A2A" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M35 12 c4 -6 12 -6 14 -4 c-3 5 -9 6 -14 4 z" fill={u(id, 'green')} />
      {shine('M16 28 c1 -6 5 -9 10 -9 c-4 2 -6 6 -6 11 z')}
    </>
  ),
  bread: (id) => (
    <>
      {shadow}
      <Path d="M8 30 c0 -12 10 -18 24 -18 s24 6 24 18 c0 3 -2 5 -5 5 v16 a4 4 0 0 1 -4 4 h-30 a4 4 0 0 1 -4 -4 v-16 c-3 0 -5 -2 -5 -5 z"
            fill={u(id, 'copper')} />
      <Path d="M14 35 h36 v16 a4 4 0 0 1 -4 4 h-28 a4 4 0 0 1 -4 -4 z" fill="#F7D9B0" />
      <G stroke="#A3552C" strokeWidth={2.4} strokeLinecap="round" opacity={0.7}>
        <Path d="M20 20 l4 6 M30 17 l4 7 M40 19 l4 6" />
      </G>
      {shine('M14 26 c2 -6 8 -9 14 -10 c-6 3 -9 6 -10 11 z')}
    </>
  ),
  bottle: (id) => (
    <>
      {shadow}
      <Rect x={26} y={4} width={12} height={7} rx={2} fill="#E5484D" />
      <Path d="M27 11 h10 v6 c6 3 9 8 9 14 v21 a4 4 0 0 1 -4 4 h-20 a4 4 0 0 1 -4 -4 v-21 c0 -6 3 -11 9 -14 z"
            fill={u(id, 'green')} />
      <Rect x={18} y={32} width={28} height={13} fill="#FFFFFF" opacity={0.92} />
      <Circle cx={32} cy={38.5} r={4} fill={u(id, 'amber')} />
      {shine('M22 30 c0 -4 2 -8 6 -10 v32 h-6 z')}
    </>
  ),
  grains: (id) => (
    <>
      {shadow}
      <Path d="M18 18 c-6 8 -8 20 -6 32 a6 6 0 0 0 6 6 h28 a6 6 0 0 0 6 -6 c2 -12 0 -24 -6 -32 z" fill={u(id, 'copper')} />
      <Path d="M18 18 h28 l-4 -6 h-20 z" fill="#C97A45" />
      <Rect x={20} y={14} width={24} height={4} rx={2} fill="#2C4A38" />
      <Rect x={21} y={30} width={22} height={14} rx={3} fill="#FFFFFF" opacity={0.9} />
      <G fill={u(id, 'amber')}>
        <Ellipse cx={27} cy={37} rx={2} ry={3.2} /><Ellipse cx={32} cy={36} rx={2} ry={3.2} /><Ellipse cx={37} cy={37} rx={2} ry={3.2} />
      </G>
    </>
  ),
  cookie: (id) => (
    <>
      {shadow}
      <Circle cx={32} cy={31} r={23} fill={u(id, 'amber')} />
      <Circle cx={32} cy={31} r={23} fill="#C97A45" opacity={0.25} />
      <G fill="#5A3420">
        <Circle cx={23} cy={24} r={3.2} /><Circle cx={38} cy={21} r={2.6} /><Circle cx={42} cy={34} r={3.4} />
        <Circle cx={28} cy={38} r={3} /><Circle cx={34} cy={45} r={2.4} /><Circle cx={20} cy={36} r={2} />
      </G>
      {shine('M15 26 c2 -8 8 -13 16 -14 c-6 3 -10 8 -12 15 z')}
    </>
  ),
  sauce: (id) => (
    <>
      {shadow}
      <Path d="M28 4 h8 l2 8 h-12 z" fill="#2C4A38" />
      <Path d="M24 14 h16 l2 6 c4 3 6 7 6 12 v20 a4 4 0 0 1 -4 4 h-24 a4 4 0 0 1 -4 -4 v-20 c0 -5 2 -9 6 -12 z"
            fill={u(id, 'red')} />
      <Rect x={20} y={32} width={24} height={13} rx={3} fill="#FFFFFF" opacity={0.92} />
      <Path d="M27 39 c2 -5 8 -5 10 0" stroke={u(id, 'green')} strokeWidth={3} fill="none" strokeLinecap="round" />
      {shine('M22 28 c0 -4 2 -7 5 -9 v31 h-5 z')}
    </>
  ),
  spray: (id) => (
    <>
      {shadow}
      <Path d="M22 6 h16 v8 h8 l-2 5 h-22 z" fill={u(id, 'deep')} />
      <Rect x={26} y={19} width={10} height={6} fill="#2C4A38" />
      <Path d="M20 25 h24 l3 8 v19 a4 4 0 0 1 -4 4 h-22 a4 4 0 0 1 -4 -4 v-19 z" fill={u(id, 'ice')} />
      <Rect x={22} y={35} width={20} height={11} rx={3} fill="#FFFFFF" opacity={0.9} />
      <G fill="#8EC5FF"><Circle cx={52} cy={9} r={2} /><Circle cx={56} cy={14} r={1.6} /><Circle cx={55} cy={5} r={1.4} /></G>
      {shine('M21 28 h4 v24 h-4 z')}
    </>
  ),
  lotion: (id) => (
    <>
      {shadow}
      <Rect x={25} y={5} width={14} height={8} rx={2} fill="#2C4A38" />
      <Path d="M22 13 h20 l4 8 v31 a4 4 0 0 1 -4 4 h-20 a4 4 0 0 1 -4 -4 v-31 z" fill={u(id, 'pink')} />
      <Rect x={22} y={28} width={20} height={14} rx={3} fill="#FFFFFF" opacity={0.9} />
      <Circle cx={32} cy={35} r={4} fill={u(id, 'green')} />
      {shine('M21 22 h4 v30 h-4 z')}
    </>
  ),
  pill: (id) => (
    <>
      {shadow}
      <G transform="rotate(-40 32 30)">
        <Rect x={10} y={20} width={44} height={20} rx={10} fill="#FFFFFF" />
        <Path d="M20 20 h12 v20 h-12 a10 10 0 0 1 0 -20 z" fill={u(id, 'red')} />
        <Rect x={14} y={23} width={14} height={4} rx={2} fill="#FFFFFF" opacity={0.5} />
      </G>
      <Circle cx={47} cy={46} r={7} fill={u(id, 'green')} />
      <Path d="M43 46 h8" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  ice: (id) => (
    <>
      {shadow}
      <Path d="M12 22 l18 -10 l22 8 v24 l-18 10 l-22 -8 z" fill={u(id, 'ice')} />
      <Path d="M12 22 l22 8 l18 -10 l-22 -8 z" fill="#CFE7FF" />
      <Path d="M34 30 v24" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.7} />
      <G stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round">
        <Path d="M22 35 v12 M17 38 l10 6 M17 44 l10 -6" />
      </G>
    </>
  ),
  message: (id) => (
    <>
      {shadow}
      <Path d="M8 14 a8 8 0 0 1 8 -8 h32 a8 8 0 0 1 8 8 v22 a8 8 0 0 1 -8 8 h-20 l-10 9 v-9 h-2 a8 8 0 0 1 -8 -8 z"
            fill={u(id, 'green')} />
      <G fill="#FFFFFF">
        <Circle cx={20} cy={25} r={3.6} /><Circle cx={32} cy={25} r={3.6} /><Circle cx={44} cy={25} r={3.6} />
      </G>
      <Circle cx={50} cy={10} r={7} fill={u(id, 'amber')} />
      <Path d="M47 10 l2 2 l4 -4" stroke="#FFFFFF" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {shine('M12 12 a5 5 0 0 1 5 -4 h10 l-3 4 h-8 v8 h-4 z')}
    </>
  ),
  lock: (id) => (
    <>
      {shadow}
      <Path d="M20 28 v-8 a12 12 0 0 1 24 0 v8" stroke={u(id, 'deep')} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Rect x={12} y={26} width={40} height={30} rx={8} fill={u(id, 'amber')} />
      <Circle cx={32} cy={38} r={4.5} fill="#7A4A12" />
      <Rect x={30} y={40} width={4} height={8} rx={2} fill="#7A4A12" />
      {shine('M16 30 h6 v22 h-2 a4 4 0 0 1 -4 -4 z')}
    </>
  ),
  key: (id) => (
    <>
      {shadow}
      <Circle cx={22} cy={24} r={14} fill={u(id, 'amber')} />
      <Circle cx={22} cy={24} r={5} fill="#FFFFFF" />
      <Path d="M32 33 l18 18 M44 45 l5 -5 M38 39 l4 -4" stroke={u(id, 'amberDeep')} strokeWidth={6} strokeLinecap="round" />
      {shine('M12 20 a10 10 0 0 1 8 -7 a8 8 0 0 0 -5 8 z')}
    </>
  ),
};

function Gradients({ id }: { id: (k: string) => string }) {
  const lin = (k: string, a: string, b: string) => (
    <LinearGradient key={k} id={id(k)} x1="0" y1="0" x2="0.6" y2="1">
      <Stop offset="0" stopColor={a} />
      <Stop offset="1" stopColor={b} />
    </LinearGradient>
  );
  return (
    <Defs>
      {lin('green', '#7FD37E', '#2E8B4E')}
      {lin('deep', '#3A9A63', '#155034')}
      {lin('amber', '#FFD98A', '#EE9B1E')}
      {lin('amberDeep', '#F2B544', '#C9790F')}
      {lin('copper', '#F0B486', '#B5602F')}
      {lin('cream', '#FFFFFF', '#E0EEE4')}
      {lin('glass', '#E9F8EC', '#BFE3C8')}
      {lin('mint', '#F1FBF3', '#9ED3AB')}
      {lin('red', '#FF9A8F', '#D93A3A')}
      {lin('ice', '#A9D6FF', '#3F86E0')}
      {lin('iceDeep', '#6FB0F5', '#2E6CC2')}
      {lin('pink', '#FFC6D9', '#E77AA0')}
    </Defs>
  );
}

/** An illustrated icon. ``bg`` draws it on a soft round/rounded tile. */
export function Illo({ name, size = 48, bg, radius }: { name: IlloName; size?: number; bg?: string; radius?: number }) {
  const raw = useId();
  const base = `ill${raw.replace(/[^a-zA-Z0-9]/g, '')}`;
  const id = (k: string) => `${base}${k}`;
  const art = (
    <Svg width={bg ? size * 0.78 : size} height={bg ? size * 0.78 : size} viewBox="0 0 64 64">
      <Gradients id={id} />
      {ART[name](id)}
    </Svg>
  );
  if (!bg) return art;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={0} y={0} width={64} height={64} rx={radius ?? 18} fill={bg} />
      <G transform="translate(7 7) scale(0.78)">
        <Gradients id={id} />
        {ART[name](id)}
      </G>
    </Svg>
  );
}
