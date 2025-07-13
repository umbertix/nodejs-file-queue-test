# Architectural Considerations

## State Management & Idempotency
One of the main challenges is tracking the current state of file processing, especially to support resuming partially processed files if they are re-submitted or if we endup implementing a "retry" strategy for failed jobs (e.g., scaling events, OOM). Ensuring idempotency is crucial to prevent duplicate processing and data corruption. The current implementation would not work correctly if a file with and a same name is submitted during the process of the same, some sort of hashing mechanism to identify unique files, regardless of the name should be implemented, aswell as an early validation to avoid superseeding ongoing import processes.

## Error Handling & Limitations

- **Error Handling:**
  - If Redis is unavailable, the API will return a 500 error and log the issue.
  - If the input file is missing or unreadable, the import will fail with an error.
  - Errors during file writing or queue operations are logged and surfaced via the API response.

- **Known Limitations:**
  - No file upload API: Input files must be present on disk.
  - Idempotency is not fully enforced; submitting the same file multiple times may cause duplicate processing unless a hashing/uniqueness mechanism is implemented.
  - No authentication or authorization on endpoints.
  - Only Redis is supported as a queue backend out of the box.
  - Redis is set for unsecure connection at the time.

## Scalability & Developer Experience
Scalability has been a key consideration throughout the design. To facilitate onboarding and maintainability, I have incorporated tools such as Makefile, NVM, and Docker. These tools help standardize the development environment and streamline common tasks.

## Deployment Strategy
The proposed CI/CD pipeline includes the following steps:
1. **Format**  
2. **Lint**  
3. **Tests**  
4. **Security Checks**  
5. **Docker Build, Tag, and Push**  
6. **Create PR to Update Manifest with Latest Version**  
7. **Approve/Merge**  
8. **ArgoCD Rollout**

## File Upload/Download Handling
Although not implemented, future considerations for file upload/download include:
- Ensuring files are uploaded and kept if necessary while processing the input, or failing fast and requiring the user to re-upload if an error occurs if that is the desired output
- Designing ingestion retries carefully to avoid data duplication from unfinished processes aswell as concurrency from the input by the user by establishing some strategy to identify the uniqueness of the file.

## Testing
Unfortunetly I did run out of time to fully test the application, but the idea has been to use dependency injection aswell as well known frameworks to try an easy the testing aspect of the application.

## Summary
The architecture prioritizes reliability, scalability, and ease of use for developers, with a focus on robust state management and clear deployment practices.