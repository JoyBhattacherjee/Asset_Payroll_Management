# API Reference

Base path: `API_PREFIX` (default `/api/v1`). All protected routes require an
`Authorization: Bearer <accessToken>` header. Interactive docs live at `/docs`.

## Conventions

- **List endpoints** accept `?page`, `?limit`, `?sort` (e.g. `-createdAt`) and
  usually `?search`. They return a `meta` block with pagination info.
- **Success** responses: `{ success, message, data, meta? }`.
- **Error** responses: `{ success, message, errors? }`.

---

## Auth

| Method | Path                    | Auth | Description                              |
| ------ | ----------------------- | ---- | ---------------------------------------- |
| POST   | `/auth/register`        | —    | Create an account, returns token pair    |
| POST   | `/auth/login`           | —    | Log in, returns token pair               |
| POST   | `/auth/refresh`         | —    | Rotate refresh token → new pair          |
| POST   | `/auth/logout`          | —    | Revoke a refresh token                   |
| GET    | `/auth/me`              | ✅   | Current user                             |
| PATCH  | `/auth/change-password` | ✅   | Change password (revokes other sessions) |

## Users  _(USER_* permissions)_

| Method | Path         | Description            |
| ------ | ------------ | ---------------------- |
| GET    | `/users`     | List users             |
| POST   | `/users`     | Create a user          |
| GET    | `/users/:id` | Get a user             |
| PATCH  | `/users/:id` | Update roles / profile |
| DELETE | `/users/:id` | Deactivate a user      |

## Departments

| Method | Path               | Description          |
| ------ | ------------------ | -------------------- |
| GET    | `/departments`     | List departments     |
| POST   | `/departments`     | Create a department  |
| GET    | `/departments/:id` | Get a department     |
| PATCH  | `/departments/:id` | Update a department  |
| DELETE | `/departments/:id` | Delete (if empty)    |

## Employees

| Method | Path                     | Description                        |
| ------ | ------------------------ | ---------------------------------- |
| GET    | `/employees`             | List employees (HR/Admin)          |
| POST   | `/employees`             | Create an employee profile         |
| GET    | `/employees/:id`         | Get an employee                    |
| PATCH  | `/employees/:id`         | Update an employee                 |
| GET    | `/employees/me`          | My profile (self-service)          |
| GET    | `/employees/me/assets`   | Assets assigned to me              |
| GET    | `/employees/me/payslips` | My payslips                        |
| GET    | `/employees/me/leaves`   | My leave requests                  |
| POST   | `/employees/me/leaves`   | Request leave                      |

## Assets

| Method | Path                        | Description                          |
| ------ | --------------------------- | ------------------------------------ |
| GET    | `/assets/categories`        | List categories                      |
| POST   | `/assets/categories`        | Create a category                    |
| GET    | `/assets`                   | List assets (filter by status/cat)   |
| POST   | `/assets`                   | Create an asset                      |
| GET    | `/assets/:id`               | Get an asset                         |
| PATCH  | `/assets/:id`               | Update an asset                      |
| DELETE | `/assets/:id`               | Delete an asset (if not assigned)    |
| GET    | `/assets/:id/depreciation`  | Current book value (`?asOf=`)        |
| POST   | `/assets/:id/assign`        | Assign to an employee                |
| POST   | `/assets/:id/return`        | Return the asset                     |
| GET    | `/assets/:id/assignments`   | Assignment history                   |
| POST   | `/assets/:id/maintenance`   | Log maintenance                      |
| GET    | `/assets/:id/maintenance`   | Maintenance history                  |

## Payroll

| Method | Path                                    | Description                       |
| ------ | --------------------------------------- | --------------------------------- |
| POST   | `/payroll/salary-structures`            | Set an employee's salary structure|
| GET    | `/payroll/salary-structures/:employeeId`| Get active structure              |
| GET    | `/payroll/runs`                         | List payroll runs                 |
| POST   | `/payroll/runs`                         | Generate a run (creates payslips) |
| GET    | `/payroll/runs/:id`                     | Get a run                         |
| POST   | `/payroll/runs/:id/approve`             | Approve a completed run           |
| GET    | `/payroll/payslips`                     | List payslips (filterable)        |
| GET    | `/payroll/payslips/:id`                 | Get a payslip                     |

### Generate a payroll run — request body

```jsonc
{
  "month": 6,
  "year": 2025,
  "workingDays": 30,
  "lopOverrides": { "<employeeId>": 2 },   // optional manual loss-of-pay days
  "notes": "June cycle"
}
```

## Leaves

| Method | Path                 | Description                         |
| ------ | -------------------- | ----------------------------------- |
| GET    | `/leaves`            | List leave requests (HR/Manager)    |
| PATCH  | `/leaves/:id/review` | Approve / reject a request          |

## Reports

| Method | Path                    | Description                    |
| ------ | ----------------------- | ------------------------------ |
| GET    | `/reports/dashboard`    | Aggregate counters & totals    |
| GET    | `/reports/headcount`    | Headcount by department        |
| GET    | `/reports/audit-logs`   | Paginated audit trail (Admin)  |
