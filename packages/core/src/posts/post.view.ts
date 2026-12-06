import { photoUrl } from '@rokpet/clients/storage';
import { maskKhPhone } from '../accounts/phone';

// What leaves the server. The secret mark, guest email and finish token never do.

export type PostCard = {
  id: string;
  kind: 'lost' | 'found';
  status: 'live' | 'matched' | 'home' | 'closed';
  petType: 'dog' | 'cat';
  sex: 'male' | 'female' | 'unknown';
  name: string | null;
  breed: string | null;
  colours: string[];
  placeText: string;
  seenAt: string;
  createdAt: string;
  rewardUsd: number | null;
  photoUrl: string | null;
  distanceM: number | null;
  // a found report whose finder has not passed the phone check yet
  unchecked: boolean;
};

export type PostDetail = PostCard & {
  hasCollar: boolean | null;
  publicMarks: string | null;
  petNow: string | null;
  lat: number;
  lng: number;
  fromGpsCollar: boolean;
  photos: string[];
  isOwner: boolean;
  closedAt: string | null;
};

type CardRow = {
  id: string;
  kind: 'lost' | 'found';
  status: 'live' | 'matched' | 'home' | 'closed';
  petType: 'dog' | 'cat';
  sex: 'male' | 'female' | 'unknown';
  name: string | null;
  breed: string | null;
  colours: string[];
  placeText: string;
  seenAt: Date;
  createdAt: Date;
  rewardUsd: number | null;
  mainKey: string | null;
  distanceM?: number | null;
  finishedAt: Date | null;
};

export function toCard(row: CardRow): PostCard {
  return {
    id: row.id,
    kind: row.kind,
    status: row.status,
    petType: row.petType,
    sex: row.sex,
    name: row.name,
    breed: row.breed,
    colours: row.colours,
    placeText: row.placeText,
    seenAt: row.seenAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    rewardUsd: row.rewardUsd && row.rewardUsd > 0 ? row.rewardUsd : null,
    photoUrl: row.mainKey ? photoUrl(row.mainKey) : null,
    distanceM: row.distanceM == null ? null : Math.round(Number(row.distanceM)),
    unchecked: row.kind === 'found' && !row.finishedAt,
  };
}

// Staff see "012 *** 678" until they press Show
export const maskedPhone = (phone: string | null) => (phone ? maskKhPhone(phone) : null);
