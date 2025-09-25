# Users Management Feature

This feature provides complete CRUD (Create, Read, Update, Delete) functionality for managing users in the PrepaidPlus Merchant Portal using Framework7 DataTable.

## Features

- **Data Grid**: Framework7 DataTable with search, sorting, and pagination
- **Create User**: Modal form to create new users
- **Edit User**: Modal form to edit existing users
- **Delete User**: Confirmation dialog for user deletion
- **Validation**: Client-side validation for all user fields
- **Responsive Design**: Mobile-friendly interface

## User Data Structure

```javascript
{
    "id": "auto-generated-unique-id",
    "firstName": "Moses",
    "lastName": "Chawawa",
    "email": "moseskudzai@prepaidplus.co.bw",
    "branch": "gaborone", // gaborone, francistown, maun, kasane
    "account": "78100800", // 8 digit number
    "createdby": "juSLVOuEaKaWfd6B6QrUTZpXuTt1",
    "group": "PrepaidPlus", // PrepaidPlus or any custom group
    "password": "password",
    "role": "Administrator", // Administrator or Supervisor
    "userType": "PrepaidPlus", // Merchant or PrepaidPlus
    "currentUserUid": "juSLVOuEaKaWfd6B6QrUTZpXuTt1",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

## Architecture

The feature follows clean architecture principles:

### Data Layer

- **UserModel**: Data model with validation
- **UserRepository**: Data access layer (currently using mock data)

### Business Layer

- **Use Cases**: Business logic for CRUD operations
    - GetAllUsersUseCase
    - GetUserByIdUseCase
    - CreateUserUseCase
    - UpdateUserUseCase
    - DeleteUserUseCase

### Presentation Layer

- **UserController**: Handles UI interactions and coordinates with use cases
- **users.f7**: Framework7 template with DataTable and modal forms

## Navigation

Users can access the feature through:

- **Side Menu**: Admin → Users
- **Direct URL**: `/users`

## DataTable Features

- **Search**: Real-time search across all user data
- **Sorting**: Click column headers to sort
- **Pagination**: Automatic pagination for large datasets
- **Actions**: Edit and Delete buttons for each user
- **Responsive**: Mobile-optimized columns

## Form Validation

### Required Fields

- First Name
- Last Name
- Email (with format validation)
- Branch
- Account
- Password (minimum 6 characters)

### Dropdown Options

- **Branch**: gaborone, francistown, maun, kasane
- **Role**: Administrator, Supervisor
- **User Type**: PrepaidPlus, Merchant

## Error Handling

- Validation errors shown in toast messages
- Duplicate email prevention
- Confirmation dialogs for destructive actions
- Loading states during API operations

## Testing

Comprehensive test coverage includes:

- **Model Tests**: Validation, data transformation
- **Repository Tests**: CRUD operations, error handling
- **Use Case Tests**: Business logic validation

Run tests:

```bash
npm test src/features/users/tests/
```

## Future Enhancements

- **API Integration**: Replace mock data with real API calls
- **Role-based Permissions**: Restrict actions based on user role
- **Bulk Operations**: Select multiple users for batch actions
- **Export/Import**: CSV export and import functionality
- **Advanced Filtering**: Filter by role, branch, user type, etc.
- **Audit Trail**: Track user changes and access logs
