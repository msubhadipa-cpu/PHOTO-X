const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {getFirestore}=require('firebase-admin/firestore');
initializeApp();
const ADMIN_EMAIL='lov96275@gmail.com';
async function requireAdmin(request){
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in required.');
  const user=await getAuth().getUser(request.auth.uid);
  if(user.customClaims?.admin!==true) throw new HttpsError('permission-denied','Super Admin only.');
  return user;
}
// Only the verified, pre-approved mailbox can bootstrap itself as Super Admin.
exports.bootstrapSuperAdmin=onCall(async request=>{
  if(!request.auth) throw new HttpsError('unauthenticated','Sign in first.');
  const user=await getAuth().getUser(request.auth.uid);
  if((user.email||'').toLowerCase()!==ADMIN_EMAIL || user.emailVerified!==true)
    throw new HttpsError('permission-denied','This account is not the approved verified admin email.');
  await getAuth().setCustomUserClaims(user.uid,{...(user.customClaims||{}),admin:true});
  return {success:true,message:'Super Admin enabled. Sign out and sign in again.'};
});
exports.adminListUsers=onCall(async request=>{
  await requireAdmin(request);
  const result=await getAuth().listUsers(1000);
  return {total:result.users.length,users:result.users.map(u=>({uid:u.uid,email:u.email||'',disabled:u.disabled}))};
});
exports.adminSetUserDisabled=onCall(async request=>{
  await requireAdmin(request);
  const {uid,disabled}=request.data||{};
  if(typeof uid!=='string'||typeof disabled!=='boolean') throw new HttpsError('invalid-argument','uid and disabled are required.');
  if(uid===request.auth.uid && disabled) throw new HttpsError('failed-precondition','You cannot disable your own admin account.');
  const target=await getAuth().getUser(uid);
  if((target.email||'').toLowerCase()===ADMIN_EMAIL) throw new HttpsError('permission-denied','The Super Admin account is protected.');
  await getAuth().updateUser(uid,{disabled});
  return {success:true};
});
