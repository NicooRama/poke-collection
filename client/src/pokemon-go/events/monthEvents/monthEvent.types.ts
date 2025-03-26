export enum EventType {
  Featured = 'featured',
  Legendary = 'legendary',
  Dynamax = 'dynamax',
  Week = 'week',
  WeekRaid = 'weekRaid',
  WeekDynamax = 'weekDynamax',
  CommunityDay = 'communityDay',
  RaidDay = 'raidDay',
  HatchDay = 'hatchDay',
}

export const eventTypes = Object.values(EventType);

export enum EventCommunityType {
  Normal = 'normal',
  Classic = 'classic'
}

export enum EventBonusType {
  Exp = 'exp',
  Evolution = 'evolution',
  Stardust = 'stardust',
  Candy = 'candy',
  Hatch = 'hatch',
  Lure = 'lure',
  Incense = 'incense',
  XlCandyTrade = 'xlCandyTrade'
}
