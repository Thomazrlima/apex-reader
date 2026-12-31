// Public approved WebP assets may be distributed from an immutable GitHub commit.
// Exact host, owner, repository, volume and 40-hex revision are mandatory.
export const MEDIA_REPOSITORIES=Object.freeze({'volume-05':'https://raw.githubusercontent.com/Thomazrlima/apex-reader/','volume-06':'https://raw.githubusercontent.com/Thomazrlima/apex-reader/','volume-07':'https://raw.githubusercontent.com/Thomazrlima/apex-reader/','volume-08':'https://raw.githubusercontent.com/Thomazrlima/apex-reader/','volume-09':'https://raw.githubusercontent.com/Thomazrlima/apex-reader/','volume-10':'https://raw.githubusercontent.com/Thomazrlima/apex-reader/'});
const safe=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)+$/.test(x)&&!x.split('/').some(p=>p==='.'||p==='..');
function validOrigin(id,x){const base=MEDIA_REPOSITORIES[id];return Object.hasOwn(MEDIA_REPOSITORIES,id)&&typeof x==='string'&&x.startsWith(base)&&/^[a-f0-9]{40}$/.test(x.slice(base.length));}
export function validMediaOrigins(origins,volumes){
 if(origins===undefined)return true;
 if(!origins||typeof origins!=='object'||Array.isArray(origins))return false;
 const ids=new Set(volumes.map(v=>v.id));
 return Object.keys(origins).every(id=>ids.has(id)&&validOrigin(id,origins[id]));
}
export function mediaShardForPath(path,origins){
 if(!safe(path))throw Error('invalid media path');
 if(origins===undefined)return null;
 const m=path.match(/^media\/(volume-[0-9]+)\/.+\.webp$/)||path.match(/^localization\/(?:en|fr|es|pt-PT|ja-JP)\/(volume-[0-9]+)-.+\.webp$/);
 if(!m||!Object.hasOwn(origins,m[1]))return null;
 if(!validOrigin(m[1],origins[m[1]]))throw Error('unapproved media origin');
 // New V6 lettering overlays use the existing Site static host; hashes are still verified.
 // Old V6 overlay paths keep their original immutable GitHub origin.
 if(/^localization\/(?:en|fr|es|pt-PT|ja-JP)\/volume-06-local-c[0-9]+-p[0-9]+\.webp$/.test(path))return null;
 // V7 lettering overlays are same-origin build assets, with hash checks preserved.
 if(/^localization\/(?:en|fr|es|pt-PT|ja-JP)\/volume-07-local-(?:c[0-9]+-p[0-9]+|author-note|editorial|back-cover)\.webp$/.test(path))return null;
 return origins[m[1]];
}
export function resolveMediaPath(path,origins){const shard=mediaShardForPath(path,origins);return shard?shard+'/'+path:path;}
