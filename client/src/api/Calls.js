import axios from "axios";
import {
  generateKeys,
  encryptData,
  decryptData,
  encryptPrivateKey,
} from "./Crypto";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const verbose = true;

export const isUser = async (email) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, { email });
    return !!response.data;
  } catch (error) {
    return false;
  }
};

export const getUser = async (email, password) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, { email });
    return {
      keys: response.data.encryptedPrivateKey,
      groups: [],
    };
  } catch (error) {
    console.log("new user, generating keys for " + email);
    let pair = await generateKeys();
    let encpair = await encryptPrivateKey(pair, password);
    
    await axios.post(`${API_URL}/auth/register`, {
      email,
      publicKey: encpair.public,
      encryptedPrivateKey: encpair.private
    });

    return {
      keys: encpair.private,
      groups: [],
    };
  }
};

export const addUserFile = async (file, email, key, dupe) => {
  if (dupe) await deleteFile(dupe);
  
  let dataurlfile = await fileToDataUrl(file);
  let encdataurl = await encryptData(dataurlfile, key);

  // Create a blob from the encrypted data string
  const blob = new Blob([encdataurl], { type: 'text/plain' });
  
  const formData = new FormData();
  formData.append('file', blob, file.name);
  formData.append('fileName', file.name);
  formData.append('size', file.size);
  formData.append('ownerEmail', email);
  formData.append('encryptedKey', key);

  await axios.post(`${API_URL}/files/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const getUserFiles = async (email) => {
  const response = await axios.get(`${API_URL}/files`, { params: { email } });
  return response.data.map(f => ({
    id: f.id,
    owner: email,
    filename: f.fileName,
    url: `${API_URL}/files/download/${f.id}`,
    encryptedKey: f.encryptedKey
  }));
};

export const deleteFile = async (file) => {
  await axios.post(`${API_URL}/files/delete/${file.id}`);
};

export const downloadFile = async (file, key) => {
    try {
        const response = await axios.get(file.url, { responseType: 'blob' });
        const text = await response.data.text();
        
        let decdata = await decryptData(text, key);
        let decfile = await dataUrlToFile(decdata.message, file.filename);
        let fileurl = URL.createObjectURL(decfile);
        
        let a = document.createElement("a");
        a.href = fileurl;
        a.download = file.filename;
        a.click();
    } catch (error) {
        console.error("Download failed", error);
    }
};

export const createGroup = async (email, name, password) => {
  let pair = await generateKeys();
  let encpair = await encryptPrivateKey(pair, password);
  
  await axios.post(`${API_URL}/groups`, {
    name: name,
    ownerEmail: email,
    encryptedPrivateKey: encpair.private
  });
};

export const getUsersGroups = async (email) => {
    const response = await axios.get(`${API_URL}/groups`, { params: { email } });
    return response.data.map(g => ({
        id: g.id,
        owner: email,
        name: g.name,
        keys: g.encryptedPrivateKey
    }));
};

export const dataUrlToFile = (dataurl, filename) => {
  return new Promise((resolve) => {
    var arr = dataurl.split(","),
      mime = arr[0].match(/:(.*?);/)[1],
      bstr = atob(arr[1]),
      n = bstr.length,
      u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    resolve(new File([u8arr], filename, { type: mime }));
  });
};

export const fileToDataUrl = (file) => {
  return new Promise((resolve) => {
    var reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => resolve(reader.result);
  });
};
