const apiKeyInput = document.getElementById("apiKeyInput");
const languageInput = document.getElementById("languageInput");
const aboutInput = document.getElementById("aboutInput");

const difficultySelect = document.getElementById("difficultySelect");

const createstoryBtn = document.getElementById("createstoryBtn");

const storyText = document.getElementById("storyText");

const dataObj = {
  difficulty: null, 
  language: null,
  about: null
}

//func

async function callDeepSeek(formObj){
  const apiKey = apiKeyInput.value;	
  const url = "https://api.deepseek.com/chat/completions";
  
  //prompt
  const systemPrompt = `You are an educational story generator creating short stories for language students.
  You must create generate a story appropriate for skill levels 1 out of 10.
  Difficulty 1 questions should be very simple with basic vocabulary.
  Difficulty 5 is intermediate and assumes someone competent.
  Difficulty 10 questions should be complex and challenging.

  Make sure the story focuses around ${dataObj.about} if it exists, otherwise, make it about anything.`;

  const userPrompt = `Create a difficulty ${dataObj.difficulty} short story about ${dataObj.about}(if null then create general story) in the language of ${dataObj.language}.`;
  
  try {
    const response = await fetch(url, {
	  method: "POST",
	  headers: {
	    "Content-Type": "application/json",
	    "Authorization": `Bearer ${apiKey}`	  
      },
      
      body: JSON.stringify({
        model: "deepseek-v4-flash",
        messages: [
          {role: "system", content: systemPrompt},
          {role: "user", content: userPrompt}
        ],
        temperature: 0.7,
        max_tokens: 500,
        stream: false  	
	  })	
	}); 
	if(!response.ok){
	  const errorData = await response.json();
	  throw new Error(`API  Error: ${errorData.error?.message || response.statusText}`);
	} 
	
	const data = await response.json();
	return data.choices[0].message.content;
	
  } catch(error){
	  console.error("DeepSeek API call failed:", error);
	  return null;  
	}
}

//btn

createstoryBtn.addEventListener("click", async function(){
  //store data
  dataObj.difficulty = difficultySelect.value;
  dataObj.language = languageInput.value;
  dataObj.about = aboutInput.value;
  
  //if(!dataObj.langauge){alert("Please enter a language"); return;}
  
  //console.log(dataObj);
    
  //call ai
  storyText.textContent = "Generating question...";
  createstoryBtn.disabled = true;
  
  //call deepseek
  const response = await callDeepSeek(dataObj);
  
  //display results
  if(response){
    storyText.textContent = response;
    console.log("Generated story:", response);	   
  }	
  else {
  console.error("API returned null response. Check the console above for details.");
  questionText.textContent = "Failed to generate question. Please try again.";
  }
  
  createstoryBtn.disabled = false;
});
