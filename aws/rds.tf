// reads the current secret
data "aws_secretsmanager_secret_version" "DB_USERNAME" {
  secret_id = aws_secretsmanager_secret.DB_USERNAME.arn
}

data "aws_secretsmanager_secret_version" "DB_PASSWORD" {
  secret_id = aws_secretsmanager_secret.DB_PASSWORD.arn
}

resource "aws_db_instance" "postgres" {
  identifier        = "airtrack-db-instance"
  engine            = "postgres"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  engine_version    = "16"
  skip_final_snapshot    = true
    apply_immediately = true
  db_name           = "airtrack"
   username          = data.aws_secretsmanager_secret_version.DB_USERNAME.secret_string
  password          = data.aws_secretsmanager_secret_version.DB_PASSWORD.secret_string
  multi_az          = false
  publicly_accessible = false
  backup_retention_period = 7
  storage_type      = "gp3"
  storage_encrypted = true
  vpc_security_group_ids = [aws_security_group.rds.id]
}

output "postgres_endpoint" { // add rds instance name
     value = aws_db_instance.postgres.endpoint
}

output "postgres_endpoint2" { // add rds instance name
     value = "postgresql://"+"{username}"+"{password}"+"@"+aws_db_instance.postgres.endpoint
}

output "rds"    { value = aws_db_instance.postgres.address }