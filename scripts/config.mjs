// One place to read settings. A placeholder value (the word "replace" and
// "me" joined by an underscore, TODO, changeme, or <...>) counts as unset, so a half-configured site falls back to sample data instead of
// calling Airtable or Donorbox with a fake key.
const PLACEHOLDER = /^(replace[_ -]?me|todo|changeme|<.*>)$/i;

export function setting(key, env = process.env) {
  const value = String(env[key] ?? '').trim();
  return PLACEHOLDER.test(value) ? '' : value;
}

/** First set value among the keys, in order. */
export function firstSetting(keys, env = process.env) {
  for (const key of keys) {
    const value = setting(key, env);
    if (value) return value;
  }
  return '';
}

// One Airtable token with read and write access to the Primordia Grants base
// serves every part of the site. Older names still work.
export const grantsToken = (env = process.env) => firstSetting(['GRANTS_AIRTABLE_WRITE_TOKEN', 'GRANTS_AIRTABLE_TOKEN', 'AIRTABLE_TOKEN'], env);
export const grantsReadToken = (env = process.env) => firstSetting(['GRANTS_AIRTABLE_TOKEN', 'GRANTS_AIRTABLE_WRITE_TOKEN', 'AIRTABLE_TOKEN'], env);
