export const DEFAULT_DONE_SOUND = 'ding-small-bell.mp3';

export const CONFIG_SOUND_FILES = [DEFAULT_DONE_SOUND] as const;

export type ConfigSoundFile = (typeof CONFIG_SOUND_FILES)[number];

export const isConfigSoundFile = (
  soundFile: string | null | undefined,
): soundFile is ConfigSoundFile =>
  !!soundFile && CONFIG_SOUND_FILES.includes(soundFile as ConfigSoundFile);

export const normalizeConfigSoundFile = (
  soundFile: string | null | undefined,
): ConfigSoundFile | null => (isConfigSoundFile(soundFile) ? soundFile : null);
