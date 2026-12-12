// Do not rewrite speech. Suppress likely playback echo before executing commands.
const words=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function wakeCommand(text){const q=String(text).trim();const m=q.match(/^hey[ ,]+(?:d[ .-]*f[ .-]*a[ .-]*b|dee[ -]*fab)(?:\b|$)[ ,.!?]*/i);return m?{command:q.slice(m[0].length).trim()}:null;}
export function isPlaybackEcho(text,spoken){const q=words(text),s=words(spoken);if(!q||!s)return false;return (` ${s} `).includes(` ${q} `)||(` ${q} `).includes(` ${s} `);}
export const bossGreeting='Hello boss.';

export const isStopInstruction=text=>/^(?:stop listening|stop (?:the )?(?:assistant|conversation)|close (?:the )?assistant|goodbye dfab|(?:ok(?:ay)?[ ,]+)?(?:bye|goodbye|good bye)(?: boss)?|bye boss)[.!?]*$/i.test(String(text).trim());
