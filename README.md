V2:

Workflow is implemented, there are 2 functional nodes:
  - Trigger - event based only
  - Approval node
Sends in-app notifications when there is approval task assigned to the user, the user can approve/reject/return for correction

MariaDB is used as a database
Data is synchronized from odoo to mariadb
Dashboard V1 microservice is implemented but aggregation logic is not 100% correct.
Security V1 is implemented but with weak logic, its implementation did not work as expected.

