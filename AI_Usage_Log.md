
# AI Usage Log – SuDu AI Production Order Dashboard

## 1. Purpose

AI assistance was used during the development of the SuDu AI Production Order Dashboard to support implementation, debugging, code review, testing, and documentation.

All generated suggestions were reviewed and tested during development.

## 2. AI Tools Used

- ChatGPT – Technical guidance, code suggestions, debugging assistance, and documentation support.

## 3. Prompts and How AI Assistance Was Used

| No. | Prompt / Request | AI Assistance | How It Was Used |
|---|---|---|---|
| 1 | Help me build a production order management dashboard using Vue and Node.js. | Suggested application structure and implementation steps. | Used as guidance while creating the frontend and backend. |
| 2 | Help me implement REST API endpoints for production orders. | Provided examples for GET, POST, and PATCH endpoints. | Reviewed and adapted the API code for the application. |
| 3 | Help me integrate SQLite with the Node.js backend. | Suggested database initialization and query handling. | Used to implement persistent order storage. |
| 4 | Help me implement JWT authentication. | Provided guidance for registration, login, token generation, and authentication middleware. | Adapted the authentication implementation and tested login functionality. |
| 5 | Help me debug frontend and backend integration issues. | Explained errors and suggested code corrections. | Applied corrections and verified the application locally. |
| 6 | Help me implement automated priority classification for production orders. | Suggested rule-based priority logic using quantity, due date, and order status. | Implemented and tested High, Medium, and Low priority results. |
| 7 | Help me write backend API tests using Jest and Supertest. | Provided test examples for API operations and validation. | Adapted the tests and verified the test suite. |
| 8 | Help me handle invalid JSON and unknown API endpoints. | Suggested error-handling middleware and 404 responses. | Added error handling and corresponding automated tests. |
| 9 | Help me add production analytics using Chart.js in Vue. | Provided guidance for chart integration and status-based data calculation. | Used the suggestions to display production order status analytics. |
| 10 | Help me prepare project documentation. | Suggested README sections and technical explanations. | Reviewed and adapted the documentation to describe the implemented prototype and future improvements. |

## 4. Human Review and Validation

AI-generated suggestions were not accepted blindly.

The following activities were performed during development:

- Reviewed the suggested code before adding it to the project.
- Corrected errors encountered during frontend and backend integration.
- Tested user login and authentication.
- Verified production order creation and status updates.
- Checked priority classification using different order quantities and due dates.
- Executed automated backend tests using Jest and Supertest.
- Updated documentation to distinguish implemented features from proposed future enhancements.

## 5. Independent Decisions and Contributions

The following implementation and validation decisions were made during the project:

- Selected Vue 3 for the frontend.
- Used Node.js and Express.js for backend API development.
- Used SQLite for database storage.
- Integrated JWT-based authentication.
- Selected business rules for production priority classification.
- Integrated production analytics into the dashboard.
- Reviewed application behavior and resolved development issues through testing.

## 6. Limitations

The priority classification currently uses predefined business rules. It does not use a trained machine-learning model.

Microservices, advanced AI prediction, and additional enterprise integrations are identified as possible future enhancements rather than completed features.

## 7. Conclusion

ChatGPT was used as a development assistant for technical guidance, debugging, implementation examples, testing support, and documentation.

The final application was reviewed and tested locally. Responsibility for reviewing and validating the submitted implementation remained with the developer.
