CREATE TABLE `api_key` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `key` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `user_id` int(10) NOT NULL,
  `created_date` datetime NOT NULL DEFAULT (current_timestamp()),
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `expires` datetime
);

CREATE TABLE `docker_host` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `user_id` int(10) NOT NULL,
  `docker_daemon` varchar(255),
  `docker_type` varchar(255),
  `name` varchar(255)
);

CREATE TABLE `domain_expiry` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `last_check` datetime,
  `domain` varchar(255) NOT NULL,
  `expiry` datetime,
  `last_expiry_notification_sent` int(11)
);

CREATE TABLE `group` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `created_date` datetime NOT NULL DEFAULT (current_timestamp()),
  `public` tinyint(1) NOT NULL DEFAULT 0,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `weight` int(11) NOT NULL DEFAULT 1000,
  `status_page_id` int(10)
);

CREATE TABLE `heartbeat` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `important` tinyint(1) NOT NULL DEFAULT 0,
  `monitor_id` int(10) NOT NULL,
  `status` smallint(6) NOT NULL,
  `msg` text,
  `time` datetime NOT NULL,
  `ping` bigint(20),
  `duration` int(11) NOT NULL DEFAULT 0,
  `down_count` int(11) NOT NULL DEFAULT 0,
  `end_time` datetime,
  `retries` int(11) NOT NULL DEFAULT 0,
  `response` text
);

CREATE TABLE `incident` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `style` varchar(30) NOT NULL DEFAULT 'warning',
  `created_date` datetime NOT NULL DEFAULT (current_timestamp()),
  `last_updated_date` datetime,
  `pin` tinyint(1) NOT NULL DEFAULT 1,
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `status_page_id` int(10)
);

CREATE TABLE `knex_migrations` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `name` varchar(255),
  `batch` int(11),
  `migration_time` timestamp
);

CREATE TABLE `knex_migrations_lock` (
  `index` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `is_locked` int(11)
);

CREATE TABLE `maintenance` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` text NOT NULL,
  `user_id` int(10),
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `strategy` varchar(50) NOT NULL DEFAULT 'single',
  `start_date` datetime,
  `end_date` datetime,
  `start_time` time,
  `end_time` time,
  `weekdays` varchar(250) DEFAULT '[]',
  `days_of_month` text DEFAULT '[]',
  `interval_day` int(11),
  `cron` text,
  `timezone` varchar(255),
  `duration` int(11),
  `last_start_date` datetime
);

CREATE TABLE `maintenance_status_page` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `status_page_id` int(10) NOT NULL,
  `maintenance_id` int(10) NOT NULL
);

CREATE TABLE `monitor` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `name` varchar(150),
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `user_id` int(10),
  `interval` int(11) NOT NULL DEFAULT 20,
  `url` text,
  `type` varchar(20),
  `weight` int(11) DEFAULT 2000,
  `hostname` varchar(255),
  `port` int(11),
  `created_date` datetime NOT NULL DEFAULT (current_timestamp()),
  `keyword` varchar(255),
  `maxretries` int(11) NOT NULL DEFAULT 0,
  `ignore_tls` tinyint(1) NOT NULL DEFAULT 0,
  `upside_down` tinyint(1) NOT NULL DEFAULT 0,
  `maxredirects` int(11) NOT NULL DEFAULT 10,
  `accepted_statuscodes_json` text NOT NULL DEFAULT '["200-299"]',
  `dns_resolve_type` varchar(5),
  `dns_resolve_server` varchar(255),
  `dns_last_result` text,
  `retry_interval` int(11) NOT NULL DEFAULT 0,
  `push_token` varchar(32),
  `method` text NOT NULL DEFAULT 'GET',
  `body` text,
  `headers` text,
  `basic_auth_user` text,
  `basic_auth_pass` text,
  `docker_host` int(10),
  `docker_container` varchar(255),
  `proxy_id` int(10),
  `expiry_notification` tinyint(1) DEFAULT 1,
  `mqtt_topic` text,
  `mqtt_success_message` varchar(255),
  `mqtt_username` varchar(255),
  `mqtt_password` varchar(255),
  `database_connection_string` varchar(2000),
  `database_query` text,
  `auth_method` varchar(250),
  `auth_domain` text,
  `auth_workstation` text,
  `grpc_url` varchar(255),
  `grpc_protobuf` text,
  `grpc_body` text,
  `grpc_metadata` text,
  `grpc_method` text,
  `grpc_service_name` text,
  `grpc_enable_tls` tinyint(1) NOT NULL DEFAULT 0,
  `radius_username` varchar(255),
  `radius_password` varchar(255),
  `radius_calling_station_id` varchar(50),
  `radius_called_station_id` varchar(50),
  `radius_secret` varchar(255),
  `resend_interval` int(11) NOT NULL DEFAULT 0,
  `packet_size` int(11) NOT NULL DEFAULT 56,
  `game` varchar(255),
  `http_body_encoding` varchar(25),
  `description` text,
  `tls_ca` text,
  `tls_cert` text,
  `tls_key` text,
  `parent` int(10),
  `invert_keyword` tinyint(1) NOT NULL DEFAULT 0,
  `json_path` text,
  `expected_value` varchar(255),
  `kafka_producer_topic` varchar(255),
  `kafka_producer_brokers` text,
  `kafka_producer_ssl` tinyint(1) NOT NULL DEFAULT 0,
  `kafka_producer_allow_auto_topic_creation` tinyint(1) NOT NULL DEFAULT 0,
  `kafka_producer_sasl_options` text,
  `kafka_producer_message` text,
  `oauth_client_id` text,
  `oauth_client_secret` text,
  `oauth_token_url` text,
  `oauth_scopes` text,
  `oauth_auth_method` text,
  `timeout` double NOT NULL DEFAULT 0,
  `gamedig_given_port_only` tinyint(1) NOT NULL DEFAULT 1,
  `mqtt_check_type` varchar(255) NOT NULL DEFAULT 'keyword',
  `remote_browser` int(10),
  `snmp_oid` varchar(255),
  `snmp_version` ENUM ('1', '2c', '3') DEFAULT '2c',
  `json_path_operator` varchar(255),
  `cache_bust` tinyint(1) NOT NULL DEFAULT 0,
  `conditions` text NOT NULL DEFAULT '[]',
  `rabbitmq_nodes` text,
  `rabbitmq_username` varchar(255),
  `rabbitmq_password` varchar(255),
  `smtp_security` varchar(255),
  `ws_ignore_sec_websocket_accept_header` tinyint(1) NOT NULL DEFAULT 0,
  `ws_subprotocol` varchar(255) NOT NULL DEFAULT '',
  `ping_count` int(11) NOT NULL DEFAULT 1,
  `ping_numeric` tinyint(1) NOT NULL DEFAULT 1,
  `ping_per_request_timeout` int(11) NOT NULL DEFAULT 2,
  `ip_family` varchar(4),
  `manual_status` smallint(6),
  `oauth_audience` varchar(255),
  `mqtt_websocket_path` varchar(255),
  `domain_expiry_notification` tinyint(1) DEFAULT 0,
  `save_response` tinyint(1) NOT NULL DEFAULT 0,
  `save_error_response` tinyint(1) NOT NULL DEFAULT 1,
  `response_max_length` int(11) NOT NULL DEFAULT 1024,
  `system_service_name` varchar(255),
  `subtype` varchar(10),
  `location` varchar(255),
  `protocol` varchar(20),
  `snmp_v3_username` varchar(255),
  `expected_tls_alert` varchar(50),
  `retry_only_on_status_code_failure` tinyint(1) NOT NULL DEFAULT 0,
  `screenshot_delay` int(10) NOT NULL DEFAULT 0,
  `bearer_token` text,
  `gamedig_token` text
);

CREATE TABLE `monitor_group` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `group_id` int(10) NOT NULL,
  `weight` int(11) NOT NULL DEFAULT 1000,
  `send_url` tinyint(1) NOT NULL DEFAULT 0,
  `custom_url` text
);

CREATE TABLE `monitor_maintenance` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `maintenance_id` int(10) NOT NULL
);

CREATE TABLE `monitor_notification` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `notification_id` int(10) NOT NULL
);

CREATE TABLE `monitor_tag` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `tag_id` int(10) NOT NULL,
  `value` text
);

CREATE TABLE `monitor_tls_info` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `info_json` longtext
);

CREATE TABLE `notification` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `name` varchar(255),
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `user_id` int(10),
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  `config` longtext
);

CREATE TABLE `notification_sent_history` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `type` varchar(50) NOT NULL,
  `monitor_id` int(10) NOT NULL,
  `days` int(11) NOT NULL
);

CREATE TABLE `proxy` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `user_id` int(10) NOT NULL,
  `protocol` varchar(10) NOT NULL,
  `host` varchar(255) NOT NULL,
  `port` int(11),
  `auth` tinyint(1) NOT NULL,
  `username` varchar(255),
  `password` varchar(255),
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `default` tinyint(1) NOT NULL DEFAULT 0,
  `created_date` datetime NOT NULL DEFAULT (current_timestamp())
);

CREATE TABLE `remote_browser` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `url` varchar(255) NOT NULL,
  `user_id` int(10)
);

CREATE TABLE `setting` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `key` varchar(200) NOT NULL,
  `value` text,
  `type` varchar(20)
);

CREATE TABLE `stat_daily` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `timestamp` int(11) NOT NULL COMMENT 'Unix timestamp rounded down to the nearest day',
  `ping` float(20,2) NOT NULL,
  `up` smallint(6) NOT NULL,
  `down` smallint(6) NOT NULL,
  `ping_min` float(20,2) NOT NULL DEFAULT 0,
  `ping_max` float(20,2) NOT NULL DEFAULT 0,
  `extras` text COMMENT 'Extra statistics during this time period'
);

CREATE TABLE `stat_hourly` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `timestamp` int(11) NOT NULL COMMENT 'Unix timestamp rounded down to the nearest hour',
  `ping` float(20,2) NOT NULL,
  `ping_min` float(20,2) NOT NULL DEFAULT 0,
  `ping_max` float(20,2) NOT NULL DEFAULT 0,
  `up` smallint(6) NOT NULL,
  `down` smallint(6) NOT NULL,
  `extras` text COMMENT 'Extra statistics during this time period'
);

CREATE TABLE `stat_minutely` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `monitor_id` int(10) NOT NULL,
  `timestamp` int(11) NOT NULL COMMENT 'Unix timestamp rounded down to the nearest minute',
  `ping` float(20,2) NOT NULL,
  `up` smallint(6) NOT NULL,
  `down` smallint(6) NOT NULL,
  `ping_min` float(20,2) NOT NULL DEFAULT 0,
  `ping_max` float(20,2) NOT NULL DEFAULT 0,
  `extras` text COMMENT 'Extra statistics during this time period'
);

CREATE TABLE `status_page` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `slug` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `icon` varchar(255) NOT NULL,
  `theme` varchar(30) NOT NULL,
  `published` tinyint(1) NOT NULL DEFAULT 1,
  `search_engine_index` tinyint(1) NOT NULL DEFAULT 1,
  `show_tags` tinyint(1) NOT NULL DEFAULT 0,
  `password` varchar(255),
  `created_date` datetime NOT NULL DEFAULT (current_timestamp()),
  `modified_date` datetime NOT NULL DEFAULT (current_timestamp()),
  `footer_text` text,
  `custom_css` text,
  `show_powered_by` tinyint(1) NOT NULL DEFAULT 1,
  `analytics_id` varchar(255),
  `show_certificate_expiry` tinyint(1) NOT NULL DEFAULT 0,
  `auto_refresh_interval` int(10) DEFAULT 300,
  `analytics_script_url` varchar(255),
  `analytics_type` ENUM ('google', 'umami', 'plausible', 'matomo'),
  `show_only_last_heartbeat` tinyint(1) NOT NULL DEFAULT 0,
  `rss_title` varchar(255)
);

CREATE TABLE `status_page_cname` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `status_page_id` int(10),
  `domain` varchar(255) NOT NULL
);

CREATE TABLE `tag` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `color` varchar(255) NOT NULL,
  `created_date` datetime NOT NULL DEFAULT (current_timestamp())
);

CREATE TABLE `user` (
  `id` int(10) PRIMARY KEY NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL,
  `password` varchar(255),
  `active` tinyint(1) NOT NULL DEFAULT 1,
  `timezone` varchar(150),
  `twofa_secret` varchar(64),
  `twofa_status` tinyint(1) NOT NULL DEFAULT 0,
  `twofa_last_token` varchar(6)
);

CREATE INDEX `api_key_user_id_foreign` ON `api_key` (`user_id`);

CREATE UNIQUE INDEX `domain_expiry_domain_unique` ON `domain_expiry` (`domain`);

CREATE INDEX `heartbeat_important_index` ON `heartbeat` (`important`);

CREATE INDEX `monitor_time_index` ON `heartbeat` (`monitor_id`, `time`);

CREATE INDEX `heartbeat_monitor_id_index` ON `heartbeat` (`monitor_id`);

CREATE INDEX `monitor_important_time_index` ON `heartbeat` (`monitor_id`, `important`, `time`);

CREATE INDEX `maintenance_active_index` ON `maintenance` (`active`);

CREATE INDEX `manual_active` ON `maintenance` (`strategy`, `active`);

CREATE INDEX `maintenance_user_id` ON `maintenance` (`user_id`);

CREATE INDEX `maintenance_status_page_maintenance_id_foreign` ON `maintenance_status_page` (`maintenance_id`);

CREATE INDEX `maintenance_status_page_status_page_id_foreign` ON `maintenance_status_page` (`status_page_id`);

CREATE INDEX `monitor_user_id_foreign` ON `monitor` (`user_id`);

CREATE INDEX `monitor_docker_host_foreign` ON `monitor` (`docker_host`);

CREATE INDEX `monitor_proxy_id_foreign` ON `monitor` (`proxy_id`);

CREATE INDEX `monitor_parent_foreign` ON `monitor` (`parent`);

CREATE INDEX `monitor_remote_browser_index` ON `monitor` (`remote_browser`);

CREATE INDEX `monitor_group_group_id_foreign` ON `monitor_group` (`group_id`);

CREATE INDEX `fk` ON `monitor_group` (`monitor_id`, `group_id`);

CREATE INDEX `maintenance_id_index2` ON `monitor_maintenance` (`maintenance_id`);

CREATE INDEX `monitor_id_index` ON `monitor_maintenance` (`monitor_id`);

CREATE INDEX `monitor_notification_notification_id_foreign` ON `monitor_notification` (`notification_id`);

CREATE INDEX `monitor_notification_index` ON `monitor_notification` (`monitor_id`, `notification_id`);

CREATE INDEX `monitor_tag_monitor_id_foreign` ON `monitor_tag` (`monitor_id`);

CREATE INDEX `monitor_tag_tag_id_foreign` ON `monitor_tag` (`tag_id`);

CREATE INDEX `monitor_tls_info_monitor_id_foreign` ON `monitor_tls_info` (`monitor_id`);

CREATE UNIQUE INDEX `notification_sent_history_type_monitor_id_days_unique` ON `notification_sent_history` (`type`, `monitor_id`, `days`);

CREATE INDEX `good_index` ON `notification_sent_history` (`type`, `monitor_id`, `days`);

CREATE INDEX `proxy_user_id` ON `proxy` (`user_id`);

CREATE UNIQUE INDEX `setting_key_unique` ON `setting` (`key`);

CREATE UNIQUE INDEX `stat_daily_monitor_id_timestamp_unique` ON `stat_daily` (`monitor_id`, `timestamp`);

CREATE UNIQUE INDEX `stat_hourly_monitor_id_timestamp_unique` ON `stat_hourly` (`monitor_id`, `timestamp`);

CREATE UNIQUE INDEX `stat_minutely_monitor_id_timestamp_unique` ON `stat_minutely` (`monitor_id`, `timestamp`);

CREATE UNIQUE INDEX `status_page_slug_unique` ON `status_page` (`slug`);

CREATE UNIQUE INDEX `status_page_cname_domain_unique` ON `status_page_cname` (`domain`);

CREATE INDEX `status_page_cname_status_page_id_foreign` ON `status_page_cname` (`status_page_id`);

CREATE UNIQUE INDEX `user_username_unique` ON `user` (`username`);

ALTER TABLE `stat_daily` COMMENT = 'This table contains the daily aggregate statistics for each monitor';

ALTER TABLE `stat_hourly` COMMENT = 'This table contains the hourly aggregate statistics for each monitor';

ALTER TABLE `stat_minutely` COMMENT = 'This table contains the minutely aggregate statistics for each monitor';

ALTER TABLE `api_key` ADD CONSTRAINT `api_key_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `heartbeat` ADD CONSTRAINT `heartbeat_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `maintenance` ADD CONSTRAINT `maintenance_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `maintenance_status_page` ADD CONSTRAINT `maintenance_status_page_maintenance_id_foreign` FOREIGN KEY (`maintenance_id`) REFERENCES `maintenance` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `maintenance_status_page` ADD CONSTRAINT `maintenance_status_page_status_page_id_foreign` FOREIGN KEY (`status_page_id`) REFERENCES `status_page` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor` ADD CONSTRAINT `monitor_docker_host_foreign` FOREIGN KEY (`docker_host`) REFERENCES `docker_host` (`id`);

ALTER TABLE `monitor` ADD CONSTRAINT `monitor_parent_foreign` FOREIGN KEY (`parent`) REFERENCES `monitor` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `monitor` ADD CONSTRAINT `monitor_proxy_id_foreign` FOREIGN KEY (`proxy_id`) REFERENCES `proxy` (`id`);

ALTER TABLE `monitor` ADD CONSTRAINT `monitor_remote_browser_foreign` FOREIGN KEY (`remote_browser`) REFERENCES `remote_browser` (`id`);

ALTER TABLE `monitor` ADD CONSTRAINT `monitor_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `monitor_group` ADD CONSTRAINT `monitor_group_group_id_foreign` FOREIGN KEY (`group_id`) REFERENCES `group` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_group` ADD CONSTRAINT `monitor_group_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_maintenance` ADD CONSTRAINT `monitor_maintenance_maintenance_id_foreign` FOREIGN KEY (`maintenance_id`) REFERENCES `maintenance` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_maintenance` ADD CONSTRAINT `monitor_maintenance_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_notification` ADD CONSTRAINT `monitor_notification_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_notification` ADD CONSTRAINT `monitor_notification_notification_id_foreign` FOREIGN KEY (`notification_id`) REFERENCES `notification` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_tag` ADD CONSTRAINT `monitor_tag_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_tag` ADD CONSTRAINT `monitor_tag_tag_id_foreign` FOREIGN KEY (`tag_id`) REFERENCES `tag` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `monitor_tls_info` ADD CONSTRAINT `monitor_tls_info_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `stat_daily` ADD CONSTRAINT `stat_daily_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `stat_hourly` ADD CONSTRAINT `stat_hourly_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `stat_minutely` ADD CONSTRAINT `stat_minutely_monitor_id_foreign` FOREIGN KEY (`monitor_id`) REFERENCES `monitor` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `status_page_cname` ADD CONSTRAINT `status_page_cname_status_page_id_foreign` FOREIGN KEY (`status_page_id`) REFERENCES `status_page` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
