<?php

namespace App\Enums;

enum Role: string
{
    case Cashier = 'cashier';
    case Admin   = 'admin';
    case Manager = 'manager';
}
