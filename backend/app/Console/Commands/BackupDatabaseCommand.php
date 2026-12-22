<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;

class BackupDatabaseCommand extends Command
{
    protected $signature = 'backup:database';
    protected $description = 'Backup database inventory secara otomatis';

    public function handle(): int
    {
        $backupDir = storage_path('app/backups');
        if (!File::exists($backupDir)) {
            File::makeDirectory($backupDir, 0755, true);
        }

        $connection = config('database.default');
        $filename = "backup-inventory-" . now()->format('Y-m-d_His') . ".sql";
        $filepath = "{$backupDir}/{$filename}";

        $this->info("Memulai backup database ({$connection})...");

        try {
            if ($connection === 'sqlite') {
                $dbPath = config('database.connections.sqlite.database');
                if (File::exists($dbPath)) {
                    File::copy($dbPath, str_replace('.sql', '.sqlite', $filepath));
                    $this->info("Backup SQLite berhasil disimpan ke: " . str_replace('.sql', '.sqlite', $filepath));
                }
            } else {
                // MySQL / MariaDB dump generator
                $tables = DB::select('SHOW TABLES');
                $dbName = config("database.connections.{$connection}.database");
                $prop = "Tables_in_{$dbName}";

                $handle = fopen($filepath, 'w');
                fwrite($handle, "-- Backup Database: {$dbName}\n-- Waktu: " . now()->toDateTimeString() . "\n\nSET FOREIGN_KEY_CHECKS=0;\n\n");

                foreach ($tables as $tableObj) {
                    $table = $tableObj->$prop ?? array_values((array)$tableObj)[0];
                    
                    // Create table DDL
                    $createTable = DB::select("SHOW CREATE TABLE `{$table}`");
                    $createSql = $createTable[0]->{'Create Table'} ?? '';
                    fwrite($handle, "DROP TABLE IF EXISTS `{$table}`;\n{$createSql};\n\n");

                    // Table rows
                    $rows = DB::table($table)->get();
                    foreach ($rows as $row) {
                        $rowArray = (array)$row;
                        $columns = array_map(fn($col) => "`{$col}`", array_keys($rowArray));
                        $values = array_map(function ($val) {
                            if (is_null($val)) return "NULL";
                            return "'" . addslashes((string)$val) . "'";
                        }, array_values($rowArray));

                        fwrite($handle, "INSERT INTO `{$table}` (" . implode(', ', $columns) . ") VALUES (" . implode(', ', $values) . ");\n");
                    }
                    fwrite($handle, "\n");
                }

                fwrite($handle, "SET FOREIGN_KEY_CHECKS=1;\n");
                fclose($handle);

                $this->info("Backup MySQL berhasil disimpan: {$filepath}");
            }

            // Simpan log aktivitas sistem
            Log::info("Backup database otomatis berhasil: {$filename}");

            // Hapus backup lama (pertahankan 7 backup terakhir)
            $files = collect(File::files($backupDir))
                ->sortByDesc(fn($f) => $f->getMTime())
                ->values();

            if ($files->count() > 7) {
                $files->slice(7)->each(function ($file) {
                    File::delete($file->getPathname());
                });
            }

            return Command::SUCCESS;
        } catch (\Throwable $e) {
            $this->error("Gagal melakukan backup: " . $e->getMessage());
            Log::error("Gagal backup database: " . $e->getMessage());
            return Command::FAILURE;
        }
    }
}
