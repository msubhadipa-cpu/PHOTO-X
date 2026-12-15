const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
initializeApp();

const ADMIN_EMAIL='lov96275@gmail.com';

async function requireAdmin(request){
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in required.');
  const user=await getAuth().getUser(request.auth.uid);
  if(user.customClaims?.admin!==true) throw new HttpsError('permission-denied','Super Admin only.');
  return user;
}

// Only the approved, verified mailbox can grant itself the initial admin claim.
exports.bootstrapSuperAdmin=onCall(async request=>{
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in first.');
  const user=await getAuth().getUser(request.auth.uid);
  if((user.email||'').toLowerCase()!==ADMIN_EMAIL || user.emailVerified!==true)
    throw new HttpsError('permission-denied','Sign in with the approved email and verify it first.');
  await getAuth().setCustomUserClaims(user.uid,{...(user.customClaims||{}),admin:true});
  return {success:true,message:'Super Admin enabled. Sign out and sign in again.'};
});


// Give each signed-in Firebase user the role Supabase Storage requires.
// The caller can only update their own Firebase user's custom claims.
exports.ensureSupabaseRole=onCall(async request=>{
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in required.');
  const user=await getAuth().getUser(request.auth.uid);
  if(user.customClaims?.role!=='authenticated'){
    await getAuth().setCustomUserClaims(user.uid,{
      ...(user.customClaims||{}),
      role:'authenticated'
    });
  }
  return {success:true};
});

// Paginated user listing; the dashboard requests every page and searches locally.
exports.adminListUsers=onCall(async request=>{
  await requireAdmin(request);
  const token=request.data?.pageToken;
  const result=await getAuth().listUsers(1000,typeof token==='string'?token:undefined);
  return {
    users:result.users.map(u=>({
      uid:u.uid,
      email:u.email||'',
      displayName:u.displayName||'',
      disabled:u.disabled,
      emailVerified:u.emailVerified,
      createdAt:u.metadata.creationTime||'',
      lastSignInAt:u.metadata.lastSignInTime||''
    })),
    nextPageToken:result.pageToken||null
  };
});

exports.adminSetUserDisabled=onCall(async request=>{
  await requireAdmin(request);
  const {uid,disabled}=request.data||{};
  if(typeof uid!=='string'||typeof disabled!=='boolean')
    throw new HttpsError('invalid-argument','uid and disabled are required.');
  if(uid===request.auth.uid && disabled)
    throw new HttpsError('failed-precondition','You cannot disable your own admin account.');
  const target=await getAuth().getUser(uid);
  if((target.email||'').toLowerCase()===ADMIN_EMAIL)
    throw new HttpsError('permission-denied','The Super Admin account is protected.');
  await getAuth().updateUser(uid,{disabled});
  return {success:true};
});
