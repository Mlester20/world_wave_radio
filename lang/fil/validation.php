<?php

// Only the rules this app uses; anything else falls back to English.
return [
    'boolean' => 'Dapat true o false ang :attribute.',
    'confirmed' => 'Hindi magkatugma ang :attribute.',
    'current_password' => 'Mali ang password.',
    'email' => 'Dapat valid na email address ang :attribute.',
    'in' => 'Hindi valid ang napiling :attribute.',
    'integer' => 'Dapat buong numero ang :attribute.',
    'lowercase' => 'Dapat maliliit na titik ang :attribute.',
    'max' => ['string' => 'Hindi dapat lumampas sa :max character ang :attribute.'],
    'min' => ['string' => 'Dapat hindi bababa sa :min character ang :attribute.'],
    'password' => ['numbers' => 'Dapat may kahit isang numero ang :attribute.'],
    'regex' => 'Hindi tama ang format ng :attribute.',
    'required' => 'Kailangan ang :attribute.',
    'string' => 'Dapat text ang :attribute.',
    'unique' => 'May gumagamit na ng :attribute na ito.',

    'attributes' => [
        'name' => 'pangalan',
        'email' => 'email',
        'password' => 'password',
        'current_password' => 'kasalukuyang password',
    ],
];
