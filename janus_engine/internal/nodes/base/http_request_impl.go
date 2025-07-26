package base

import (
	"bytes"
	"fmt"
	"io/ioutil"
	"net/http"
)

// executeHTTPRequestLogic contains the actual business logic for the HTTPRequestNode.
// It is called by the Execute method in the main node file.
func executeHTTPRequestLogic(url string, method string, body any) (int, string, error) {
	fmt.Printf("Executing HTTP Request Logic: %s %s\n", method, url)

	var req *http.Request
	var err error

	// Handle body based on its type
	if body != nil {
		bodyBytes, ok := body.([]byte)
		if !ok {
			// Attempt to convert from string if not bytes
			bodyString, ok := body.(string)
			if !ok {
				return 0, "", fmt.Errorf("unsupported body type: %T", body)
			}
			bodyBytes = []byte(bodyString)
		}
		req, err = http.NewRequest(method, url, bytes.NewBuffer(bodyBytes))
	} else {
		req, err = http.NewRequest(method, url, nil)
	}

	if err != nil {
		return 0, "", fmt.Errorf("failed to create request: %w", err)
	}

	// Here you could add logic to set headers, body, etc. from other parameters

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		return 0, "", fmt.Errorf("http request failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, err := ioutil.ReadAll(resp.Body)
	if err != nil {
		return 0, "", fmt.Errorf("failed to read response body: %w", err)
	}

	return resp.StatusCode, string(respBody), nil
}
