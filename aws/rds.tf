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
  // RDS needs the actual value itself, can't look up.
   username          = data.aws_secretsmanager_secret_version.DB_USERNAME.secret_string
  password          = data.aws_secretsmanager_secret_version.DB_PASSWORD.secret_string
  multi_az          = false
  publicly_accessible = false
  backup_retention_period = 7
  storage_type      = "gp3"
  storage_encrypted = true
  vpc_security_group_ids = [aws_security_group.rds.id]
}

// for DATABASE_URL for ECS task
output "postgres_endpoint" { 
  value     = "postgresql://{DB_USERNAME}:{DB_PASSWORD}@${aws_db_instance.postgres.endpoint}/${aws_db_instance.postgres.db_name}?sslmode=require"
}

// for AWS SM Session host
output "rds"    {
   value = aws_db_instance.postgres.address 
}