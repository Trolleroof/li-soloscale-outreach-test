import axios, { AxiosResponse, AxiosError } from 'axios';

// Define interfaces for type safety
interface LeadData {
  property: string;
  value: string;
}

interface LeadPayload {
  api_key: string;
  linkedin_url: string;
  list_id: string;
  data: LeadData[];
}

interface ApiResponse {
  message?: string;
  success?: boolean;
  data?: any;
}

// API endpoint
const url = "https://prosp.ai/api/v1/leads";

// Headers for the request
const headers = {
  "Content-Type": "application/json"
};

// Test payload with proper typing
const payload: LeadPayload = {
  api_key: "a0e95997-0280-4a57-ad5e-cdbabfbbc96f",
  linkedin_url: "https://www.linkedin.com/in/test-profile",
  list_id: "testapi",
  data: [
    {
      property: "first_name",
      value: "John"
    },
    {
      property: "last_name", 
      value: "Doe"
    },
    {
      property: "email",
      value: "john.doe@example.com"
    }
  ]
};

console.log("Sending request to:", url);
console.log("Payload:", JSON.stringify(payload, null, 2));

// Make the API call
axios.post<ApiResponse>(url, payload, { headers })
  .then((response: AxiosResponse<ApiResponse>) => {
    console.log("Status Code:", response.status);
    console.log("Response JSON:", JSON.stringify(response.data, null, 2));
  })
  .catch((error: AxiosError<ApiResponse>) => {
    if (error.response) {
      console.log("Error Status:", error.response.status);
      console.log("Error Response:", JSON.stringify(error.response.data, null, 2));
    } else {
      console.log("Error:", error.message);
    }
  }); 