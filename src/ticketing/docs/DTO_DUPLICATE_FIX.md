# DTO Duplicate Fix

## Issue
The application was showing the following error:
```
ERROR Duplicate DTO detected: "UserActivitySummaryDto" is defined multiple times with different schemas.
Consider using unique class names or applying @ApiExtraModels() decorator with custom schema names.
Note: This will throw an error in the next major version.
```

## Root Cause
There were two DTOs with the exact same name `UserActivitySummaryDto` defined in different modules:
1. `src/financial-analytics/dto/user-activity-analytics.dto.ts` - Used for overall user activity analytics
2. `src/ticketing/dto/ticket.dto.ts` - Used for individual user activities in ticketing context

Having duplicate DTO names causes conflicts in Swagger schema generation.

## Solution
Renamed the ticketing module's DTO from `UserActivitySummaryDto` to `TicketUserActivitySummaryDto` to ensure unique naming across the application, following the project's DTO naming convention.

### Changes Made:

1. **Renamed DTO in ticket.dto.ts**:
   ```typescript
   // Before
   export class UserActivitySummaryDto { ... }
   
   // After
   export class TicketUserActivitySummaryDto { ... }
   ```

2. **Updated controller import and usage**:
   - Changed import from `UserActivitySummaryDto` to `TicketUserActivitySummaryDto`
   - Updated `@ApiResponse` decorator to use the new DTO name

3. **Updated service method**:
   - Modified `getUserRecentActivities` to return data matching the new DTO structure

## Benefits
1. **Resolves Duplicate Error**: Eliminates the Swagger schema conflict
2. **Follows Project Standards**: Adheres to the project's DTO naming convention requiring unique names
3. **Maintains Functionality**: All existing functionality remains intact
4. **Improves Clarity**: More descriptive naming makes the DTO's purpose clearer

## Files Modified
- `src/ticketing/dto/ticket.dto.ts` - Renamed DTO class
- `src/ticketing/controllers/ticketing.controller.ts` - Updated imports and usage
- `src/ticketing/services/ticketing.service.ts` - Updated method return structure

## Verification
After the changes, the duplicate DTO error should be resolved and the application should compile without warnings.