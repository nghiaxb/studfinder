# Loans (LIB-7), approved 2026-11-02

Test environment: https://staging.library.test. Accounts: member Ann, member Ben, librarian Lee.

- A member can have at most 5 books on loan. Borrowing a 6th shows "You already have 5 books on loan" and nothing is borrowed.
- A loan lasts 14 days from the day it is borrowed.
- A member can renew a loan once, up to and including the due date. Renewing adds 14 days to the due date.
- A late return costs $0.20 for each day after the due date, up to $10.00.
- Only a librarian can waive a fee.
- A member sees and renews only their own loans.
