<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class SpaController extends Controller
{
    public function __invoke(Request $request)
    {
        $spaPath = resource_path('views/app.html');
        if (! file_exists($spaPath)) {
            $spaPath = public_path('app.html');
        }

        if (file_exists($spaPath)) {
            $html = file_get_contents($spaPath);
            $basePath = rtrim($request->getBasePath(), '/');

            if ($basePath !== '') {
                $html = str_replace(
                    ['href="/', 'src="/'],
                    ['href="'.$basePath.'/', 'src="'.$basePath.'/'],
                    $html
                );
            }

            $baseScript = '<script>window.__BASE_PATH__ = '.json_encode($basePath).';</script>';
            $html = str_replace('</head>', $baseScript."\n  </head>", $html);

            return response($html, 200)->header('Content-Type', 'text/html; charset=UTF-8');
        }

        return view('welcome');
    }
}
