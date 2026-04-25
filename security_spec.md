# Security Specification - VendaMais POS

## 1. Data Invariants
- A `Sale` must have at least one item.
- Product stock cannot be negative.
- A user can only see their own profile.
- Only authenticated users can write sales or products.
- Products must have a sale price greater than 0.

## 2. Dirty Dozen Payloads
1. Create a product with price -10.00 (Integrity)
2. Create a product without being authenticated (Identity)
3. Update someone else's user profile (Identity)
4. Create a sale with 0 items (Integrity)
5. Create a sale with a total that doesn't match items (Integrity)
6. Delete a sale (State)
7. Update a sale's total after it's been saved (State)
8. Create a product with a 2MB name (Resource Poisoning)
9. List all users as a regular operator (PII)
10. Update a product's barcode to a 1KB string (Resource Poisoning)
11. Admin spoofing by setting `role: 'admin'` in a self-profile creation (Privilege Escalation)
12. Finalize a sale that results in negative stock (State)

## 3. Implementation Strategy
- Use `isValidId` for all document IDs.
- Use `isValidProduct` and `isValidSale` helpers for write validation.
- Restrict `list` on `users` collection to prevent scraping.
- Enforce immutable fields like `createdAt` and `userId` on sales.
