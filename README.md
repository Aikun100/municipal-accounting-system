# Municipal Accounting System

A comprehensive web-based accounting system designed for municipal government financial management. This system provides tools for managing funds, transactions, journals, budgets, and financial reporting with role-based access control.

## Features

### Core Functionality
- **Fund Management**: Track and manage multiple municipal funds
- **Transaction Processing**: Record and categorize financial transactions
- **Journal Entries**: Create and manage accounting journal entries
- **Budget Management**: Plan and monitor departmental budgets
- **Financial Reporting**: Generate comprehensive financial reports
- **Audit Trail**: Complete audit logging for all financial activities

### User Management
- **Role-Based Access Control**: Three user roles (Admin, Accountant, Clerk)
- **User Authentication**: Secure login and session management
- **User Profiles**: Manage user information and permissions

### Analytics & Reporting
- **Dashboard Analytics**: Visual representation of financial data
- **Custom Reports**: Generate various financial reports
- **Export Capabilities**: Export data in multiple formats

## Technology Stack

- **Backend**: Node.js with Express.js
- **Database**: SQLite (easily configurable for other databases)
- **Template Engine**: Custom .xian template system
- **Frontend**: HTML5, CSS3, JavaScript
- **Authentication**: Session-based authentication with bcrypt

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/Aikun100/municipal-accounting-system.git
   cd municipal-accounting-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   node migrate.js
   ```

4. **Seed the database (optional)**
   ```bash
   node seed.js
   ```

5. **Start the server**
   ```bash
   npm start
   ```

6. **Access the application**
   Open your browser and navigate to `http://localhost:3000`

## Default Credentials

After seeding the database, you can log in with:

- **Admin Account**
  - Email: admin@municipal.gov
  - Password: admin123

- **Accountant Account**
  - Email: accountant@municipal.gov
  - Password: accountant123

- **Clerk Account**
  - Email: clerk@municipal.gov
  - Password: clerk123

## Project Structure

```
municipal-accounting-system/
├── controllers/        # Route controllers
├── models/            # Database models
├── views/             # Template files (.xian)
├── public/            # Static assets
│   └── assets/        # Images, CSS, JS
├── routes/            # Route definitions
├── middleware/        # Custom middleware
├── utils/             # Utility functions
├── seeds/             # Database seeders
├── index.js           # Application entry point
└── package.json       # Project dependencies
```

## Usage

### For Administrators
- Manage users and permissions
- Configure system settings
- Access all financial data
- Generate comprehensive reports

### For Accountants
- Create and manage journal entries
- Process transactions
- Manage budgets
- Generate financial reports

### For Clerks
- Enter basic transactions
- View assigned reports
- Update transaction details

## API Endpoints

### Authentication
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /register` - Registration page
- `POST /register` - Create new user

### Funds
- `GET /funds` - List all funds
- `POST /funds` - Create new fund
- `PUT /funds/:id` - Update fund
- `DELETE /funds/:id` - Delete fund

### Transactions
- `GET /transactions` - List all transactions
- `POST /transactions` - Create transaction
- `PUT /transactions/:id` - Update transaction
- `DELETE /transactions/:id` - Delete transaction

### Journals
- `GET /journals` - List journal entries
- `POST /journals` - Create journal entry
- `PUT /journals/:id` - Update journal entry
- `DELETE /journals/:id` - Delete journal entry

### Budgets
- `GET /budgets` - List budgets
- `POST /budgets` - Create budget
- `PUT /budgets/:id` - Update budget
- `DELETE /budgets/:id` - Delete budget

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please open an issue in the GitHub repository.

## Acknowledgments

- Built for municipal government financial management
- Designed with security and audit compliance in mind
- Follows accounting best practices and standards

## Changelog

### Version 1.0.0 (Initial Release)
- Complete fund management system
- Transaction processing
- Journal entry management
- Budget tracking
- User authentication and authorization
- Role-based access control
- Financial reporting
- Audit trail logging
