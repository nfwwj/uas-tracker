// CREATES the secret 
resource "aws_secretsmanager_secret" "DATABASE_URL" {
  name = "airtrack/DATABASE_URL"
}

resource "aws_secretsmanager_secret" "JWT_SECRET" {
  name = "airtrack/JWT_SECRET"
}

resource "aws_secretsmanager_secret" "DB_USERNAME" {
  name = "airtrack/DB_USERNAME"
}

resource "aws_secretsmanager_secret" "DB_PASSWORD" {
  name = "airtrack/DB_PASSWORD"
}