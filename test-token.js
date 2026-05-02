require("./shared-env");

const baseUrl = process.env.EVALUATION_BASE_URL || "http://20.207.122.201/evaluation-service";
const clientID = "ed9bfc37-82ab-448e-bb91-f2b7c8eec0fa";
const accessCode = "QkbpxH";

async function testCombinations() {
  console.log("Testing different token combinations...\n");
  
  const tokens = [
    `Bearer ${clientID}|${accessCode}`,
    `Bearer ${clientID}:${accessCode}`,
    `Bearer ${accessCode}:${clientID}`,
    `${clientID}|${accessCode}`,
    `Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9`,  // dummy JWT header
    `Bearer ${Buffer.from(`${clientID}:${accessCode}`).toString('base64')}`,
  ];

  for (const token of tokens) {
    console.log(`\nTrying: ${token.substring(0, 50)}...`);
    
    try {
      const response = await fetch(`${baseUrl}/depots`, {
        headers: {
          Authorization: token,
          Accept: "application/json",
        },
      });
      
      const data = await response.text();
      console.log(`  Status: ${response.status}`);
      
      try {
        const parsed = JSON.parse(data);
        if (response.ok) {
          console.log(`  SUCCESS! Got ${parsed.depots?.length || parsed.length || '?'} items`);
        } else {
          console.log(`  Error: ${parsed.message}`);
        }
      } catch {
        console.log(`  Response: ${data.substring(0, 80)}`);
      }
    } catch (error) {
      console.log(`  Error: ${error.message}`);
    }
  }
}

testCombinations();
