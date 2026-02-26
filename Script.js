// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore, doc, setDoc, getDoc,
  getDocs, updateDoc, deleteDoc, collection
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 🔥 DEINE FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyBwA2UmfVLCw_HLVEr5Zi8l1RZVmJQBrMI",
  authDomain: "pixel-system-7efd3.firebaseapp.com",
  projectId: "pixel-system-7efd3",
  storageBucket: "pixel-system-7efd3.firebasestorage.app",
  messagingSenderId: "907352146160",
  appId: "1:907352146160:web:2b783efb2c4920795d0235"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* --- ELEMENTE --- */
const loginBox = document.getElementById("loginBox");
const loginBtn = document.getElementById("loginBtn");
const loginName = document.getElementById("loginName");
const loginCode = document.getElementById("loginCode");

const adminBox = document.getElementById("adminBox");
const createUser = document.getElementById("createUser");
const newName = document.getElementById("newName");
const newCode = document.getElementById("newCode");
const userSelect = document.getElementById("userSelect");
const expAmount = document.getElementById("expAmount");
const giveExp = document.getElementById("giveExp");
const deleteProfile = document.getElementById("deleteProfile");
const logoutBtn = document.getElementById("logoutBtn");

const profileBox = document.getElementById("profileBox");
const profileName = document.getElementById("profileName");
const profileLevel = document.getElementById("profileLevel");
const profileExp = document.getElementById("profileExp");
const bioInput = document.getElementById("bioInput");
const saveBio = document.getElementById("saveBio");
const badgeList = document.getElementById("badgeList");
const logoutProfile = document.getElementById("logoutProfile");

const publicProfiles = document.getElementById("publicProfiles");

let currentUser = null;

/* --- LOGIN --- */
loginBtn.onclick = async () => {
  const name = loginName.value.trim();
  const code = loginCode.value.trim();

  // Admin Code
  if(code === "2526"){
    loginBox.classList.add("hidden");
    adminBox.classList.remove("hidden");
    loadUsers();
    return;
  }

  if(!name || !code) return alert("Bitte Name und Code eingeben");

  const ref = doc(db,"users",name);
  const snap = await getDoc(ref);

  // Neues Profil anlegen, falls nicht existiert
  if(!snap.exists()){
    await setDoc(ref,{
      code,
      exp:0,
      level:1,
      bio:"",
      badges:[],
      missions:[]
    });
  }

  const data = (await getDoc(ref)).data();
  if(data.code !== code) return alert("Falscher Code");

  currentUser = name;
  profileName.textContent = name;
  profileLevel.textContent = data.level;
  profileExp.textContent = data.exp;
  bioInput.value = data.bio;
  badgeList.innerHTML = data.badges.join(", ");

  loginBox.classList.add("hidden");
  profileBox.classList.remove("hidden");

  loadPublicProfiles();
};

/* --- ADMIN --- */
createUser.onclick = async () => {
  if(!newName.value || !newCode.value) return alert("Bitte Name und Code eingeben");
  await setDoc(doc(db,"users",newName.value),{
    code:newCode.value,
    exp:0,
    level:1,
    bio:"",
    badges:[],
    missions:[]
  });
  loadUsers();
  alert("Profil erstellt");
};

async function loadUsers(){
  const snap = await getDocs(collection(db,"users"));
  userSelect.innerHTML="";
  snap.forEach(d=>{
    userSelect.innerHTML += `<option>${d.id}</option>`;
  });
}

giveExp.onclick = async () => {
  const ref = doc(db,"users",userSelect.value);
  const data = (await getDoc(ref)).data();
  await updateDoc(ref,{ exp: data.exp + Number(expAmount.value) });
};

deleteProfile.onclick = async () => {
  await deleteDoc(doc(db,"users",userSelect.value));
  loadUsers();
};

/* --- PROFILE --- */
saveBio.onclick = async () => {
  await updateDoc(doc(db,"users",currentUser),{ bio: bioInput.value });
};

logoutProfile.onclick = () => location.reload();
logoutBtn.onclick = () => location.reload();

/* --- ÖFFENTLICHE PROFILE --- */
async function loadPublicProfiles(){
  const snap = await getDocs(collection(db,"users"));
  publicProfiles.innerHTML="";
  snap.forEach(u=>{
    const d=u.data();
    publicProfiles.innerHTML += `
      <div class="box">
        <h3>${u.id}</h3>
        <p>${d.bio}</p>
        <p>Badges: ${d.badges.join(", ")}</p>
      </div>
    `;
  });
}
