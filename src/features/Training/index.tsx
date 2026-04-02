import Box from "@mui/material/Box";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import React, { useState } from "react";
import { User } from "../../common/types/types";
import { updateTrainingData } from "../../api/training";
import { useMsal } from '@azure/msal-react';
import '../Training/styles.css';

const TrainingPage = () =>{
  const [value, setValue] = React.useState(0);
  const [user, setUser] = useState<User>();
const { accounts } = useMsal();
  
   const video1Url = `https://bapsyouth.sharepoint.com/sites/gujarati/_layouts/15/embed.aspx?UniqueId=e226bf2d-bfd9-4a56-a72c-fc120a130336&nav=%7B%22playbackOptions%22%3A%7B%22startTimeInSeconds%22%3A0%7D%7D&embed=%7B%22af%22%3Atrue%2C%22hvm%22%3Atrue%2C%22ust%22%3Atrue%7D&referrer=StreamWebApp&referrerScenario=EmbedDialog.Create`;
   const video2Url = `https://bapsyouth.sharepoint.com/sites/gujarati/_layouts/15/embed.aspx?UniqueId=0e07d494-e5d3-4698-859f-1277b1274361&nav=%7B%22playbackOptions%22%3A%7B%22startTimeInSeconds%22%3A0%7D%7D&embed=%7B%22af%22%3Atrue%2C%22hvm%22%3Atrue%2C%22ust%22%3Atrue%2C%22hv%22%3A%22CopyEmbedCode%22%7D&referrer=StreamWebApp&referrerScenario=EmbedDialog.Create`;
   const video3Url = `https://bapsyouth.sharepoint.com/sites/gujarati/_layouts/15/embed.aspx?UniqueId=93093059-1399-41b8-ae5d-344506f00342&nav=%7B%22playbackOptions%22%3A%7B%22startTimeInSeconds%22%3A0%7D%7D&embed=%7B%22af%22%3Atrue%2C%22hvm%22%3Atrue%2C%22ust%22%3Atrue%7D&referrer=StreamWebApp&referrerScenario=EmbedDialog.Create`;
   const video4Url = `https://bapsyouth.sharepoint.com/sites/gujarati/_layouts/15/embed.aspx?UniqueId=307dc795-9aa1-4244-a70a-508c24bdba54&nav=%7B%22playbackOptions%22%3A%7B%22startTimeInSeconds%22%3A0%7D%7D&embed=%7B%22af%22%3Atrue%2C%22hvm%22%3Atrue%2C%22ust%22%3Atrue%2C%22hv%22%3A%22CopyEmbedCode%22%7D&referrer=StreamWebApp&referrerScenario=EmbedDialog.Create`;
  //  const video5Url = `https://bapsyouth.sharepoint.com/:l:/s/gujarati/FHzAQ5k1VVRAg0_HkRu5dPoBEaOHv-mPxURh0yYPyOT9XQ?e=PPkJv2`;
    
   const handleChange = async (event, newValue) => {
    setValue(newValue);
    try {
    const response = await updateTrainingData("1",newValue,"Completed");
  } catch (error) {
    console.error("API call failed:", error);
  }
    //console.log(newValue +1);
  };
  const getUserName = () =>{
    if (user?.displayName === '') {
    const userProfile = window.localStorage.getItem('userProfile');
    if (userProfile) {
      setUser(JSON.parse(userProfile));      
    }
    return user?.displayName;
  }
  };
 
 return ( 
          <div>
            <div>
<p> Jai Swaminarayan {accounts[0].name}. Welcome to 1st Training Session. Please go through each video provided below.</p>
</div>
<div>
      <Tabs value={value} onChange={handleChange} textColor="secondary"
  indicatorColor="secondary">
        <Tab label="Module 0" />
        <Tab label="Module 1" />
        <Tab label="Module 2" />
        <Tab label="Module 3" />
        {/* <Tab label="Video 5" /> */}
      </Tabs>
      {value === 0 && <div className="video-container">
        <iframe
              width="1280"
              height="720"
              src={video1Url}
              title="Video Player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
          <div className="overlay"></div>
        </div>}
      {value === 1 && <div className="video-container"><iframe
             width="1280"
              height="720"
              src={video2Url}
              title="Video Player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
<div className="overlay"></div>
</div>}
      {value === 2 && <div className="video-container"><iframe
              width="1280"
              height="720"
              src={video3Url}
              title="Video Player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe><div className="overlay"></div></div>}
      {value === 3 && <div className="video-container"><iframe
             width="1280"
              height="720"
              src={video4Url}
              title="Video Player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe><div className="overlay"></div></div>}
      {/* {value === 4 && <div><iframe
              width="650"
              height="450"
              src={video5Url}
              title="Video Player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe></div>} */}
    </div>

         
            
          </div>
        );
    
};
export default TrainingPage;
